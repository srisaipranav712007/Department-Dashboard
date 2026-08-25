import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { recalculateAllKPIs } from '../services/kpiService';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const academicYear = (req.query.academicYear as string) || '2025-26';
    const stats = await recalculateAllKPIs(academicYear);
    res.json({ success: true, data: stats });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDashboardAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    const academicYear = (req.query.academicYear as string) || '2025-26';

    // 1. Student Analytics
    const studentsByYear = await prisma.student.groupBy({
      by: ['year'],
      _count: { id: true },
      _avg: { cgpa: true, attendancePct: true },
    });

    const studentYearData = [1, 2, 3, 4].map(y => {
      const match = studentsByYear.find(s => s.year === y);
      return {
        year: `Year ${y}`,
        yearNum: y,
        count: match?._count.id || 0,
        avgCgpa: match?._avg.cgpa ? Math.round(match._avg.cgpa * 10) / 10 : 0,
        avgAttendance: match?._avg.attendancePct ? Math.round(match._avg.attendancePct * 10) / 10 : 0,
      };
    });

    // Student achievements by category
    const achievementsByCategory = await prisma.achievement.groupBy({
      by: ['category'],
      _count: { id: true },
    });

    // Internship status breakdown
    const internshipStats = await prisma.student.groupBy({
      by: ['internshipStatus'],
      _count: { id: true },
    });

    // 2. Faculty Analytics
    const facultyActivities = await prisma.facultyActivity.groupBy({
      by: ['type'],
      _count: { id: true },
    });

    const facultyList = await prisma.faculty.findMany({
      select: {
        id: true,
        name: true,
        designation: true,
        _count: {
          select: {
            activities: true,
            publications: true,
            researchProjects: true,
          },
        },
      },
      take: 10,
    });

    // 3. Placement Analytics
    const placements = await prisma.placement.findMany({
      include: { student: { select: { name: true, rollNumber: true, year: true } } },
    });

    // Group by company
    const companyMap: Record<string, { count: number; maxPackage: number; avgPackageSum: number }> = {};
    placements.forEach(p => {
      if (!companyMap[p.companyName]) {
        companyMap[p.companyName] = { count: 0, maxPackage: 0, avgPackageSum: 0 };
      }
      companyMap[p.companyName].count++;
      companyMap[p.companyName].avgPackageSum += p.packageLpa;
      if (p.packageLpa > companyMap[p.companyName].maxPackage) {
        companyMap[p.companyName].maxPackage = p.packageLpa;
      }
    });

    const topCompanies = Object.entries(companyMap)
      .map(([company, data]) => ({
        company,
        studentsPlaced: data.count,
        highestPackage: data.maxPackage,
        avgPackage: Math.round((data.avgPackageSum / data.count) * 10) / 10,
      }))
      .sort((a, b) => b.studentsPlaced - a.studentsPlaced)
      .slice(0, 8);

    // Package ranges
    const packageTiers = {
      '3-6 LPA': placements.filter(p => p.packageLpa >= 3 && p.packageLpa < 6).length,
      '6-10 LPA': placements.filter(p => p.packageLpa >= 6 && p.packageLpa < 10).length,
      '10-15 LPA': placements.filter(p => p.packageLpa >= 10 && p.packageLpa < 15).length,
      '15-25 LPA': placements.filter(p => p.packageLpa >= 15 && p.packageLpa < 25).length,
      '25+ LPA': placements.filter(p => p.packageLpa >= 25).length,
    };

    // 4. Research Analytics
    const projectsByAgency = await prisma.researchProject.groupBy({
      by: ['fundingAgency'],
      _sum: { grantAmount: true },
      _count: { id: true },
    });

    const publicationsByYear = await prisma.publication.groupBy({
      by: ['publicationYear'],
      _count: { id: true },
      _sum: { citationCount: true },
      orderBy: { publicationYear: 'asc' },
    });

    const publicationsByIndexing = await prisma.publication.groupBy({
      by: ['indexing'],
      _count: { id: true },
    });

    // 5. Laboratory Analytics
    const labs = await prisma.laboratory.findMany({
      include: {
        usages: true,
        maintenances: { where: { status: { not: 'RESOLVED' } } },
      },
    });

    const labUtilizationData = labs.map(lab => {
      const totalUsedHours = lab.usages.reduce((sum, u) => sum + (u.actualHoursUsed || 0), 0);
      const availableHours = (lab.availableHoursPerWeek || 40) * 16;
      const utilPct = availableHours > 0 ? Math.min(100, Math.round((totalUsedHours / availableHours) * 100 * 10) / 10) : 75;
      return {
        id: lab.id,
        labCode: lab.labCode,
        labName: lab.labName,
        capacity: lab.capacity,
        totalWorkstations: lab.totalWorkstations,
        usedHours: totalUsedHours,
        availableHours,
        utilizationPct: utilPct,
        status: lab.status,
        activeIssuesCount: lab.maintenances.length,
      };
    });

    // 6. Events by Type
    const eventsByType = await prisma.departmentEvent.groupBy({
      by: ['eventType'],
      _count: { id: true },
      _sum: { participantsCount: true },
    });

    // Recent Live Feed items
    const recentAchievements = await prisma.achievement.findMany({
      take: 3,
      orderBy: { createdAt: 'desc' },
      include: { student: { select: { name: true, rollNumber: true } } },
    });

    const recentPublications = await prisma.publication.findMany({
      take: 3,
      orderBy: { createdAt: 'desc' },
    });

    const recentPlacements = await prisma.placement.findMany({
      take: 3,
      orderBy: { createdAt: 'desc' },
      include: { student: { select: { name: true } } },
    });

    res.json({
      success: true,
      analytics: {
        students: {
          yearWise: studentYearData,
          achievementsByCategory,
          internshipStats,
        },
        faculty: {
          activityTypes: facultyActivities,
          topFaculty: facultyList,
        },
        placements: {
          topCompanies,
          packageTiers,
          totalOffers: placements.length,
        },
        research: {
          fundingByAgency: projectsByAgency,
          publicationTrends: publicationsByYear,
          indexingDistribution: publicationsByIndexing,
        },
        laboratories: {
          labs: labUtilizationData,
        },
        events: {
          byType: eventsByType,
        },
        recentFeed: {
          achievements: recentAchievements,
          publications: recentPublications,
          placements: recentPlacements,
        },
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
