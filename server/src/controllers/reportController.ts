import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { generateExcelReport, generateCSVReport, generatePDFReport } from '../utils/reportExporter';

export const exportReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const { module, format, academicYear } = req.query;
    const year = String(academicYear || '2025-26');
    const fmt = String(format || 'excel').toLowerCase();
    const mod = String(module || 'dashboard').toLowerCase();

    let data: any[] = [];
    let title = 'Department Report';
    let headers: string[] = [];
    let rows: string[][] = [];

    switch (mod) {
      case 'faculty':
        const facultyList = await prisma.faculty.findMany({
          include: { _count: { select: { activities: true, publications: true, researchProjects: true } } },
        });
        title = `Faculty Directory & Output Report (${year})`;
        headers = ['Faculty ID', 'Name', 'Designation', 'Qualification', 'Specialization', 'Activities', 'Publications', 'Projects'];
        rows = facultyList.map(f => [
          f.facultyId,
          f.name,
          f.designation,
          f.qualification,
          f.specialization,
          String(f._count.activities),
          String(f._count.publications),
          String(f._count.researchProjects),
        ]);
        data = facultyList.map(f => ({
          'Faculty ID': f.facultyId,
          Name: f.name,
          Designation: f.designation,
          Qualification: f.qualification,
          Specialization: f.specialization,
          Email: f.email,
          'Experience (Years)': f.experienceYears,
          'Activities Logged': f._count.activities,
          'Publications Count': f._count.publications,
          'Research Projects': f._count.researchProjects,
        }));
        break;

      case 'students':
        const students = await prisma.student.findMany({
          orderBy: [{ year: 'asc' }, { rollNumber: 'asc' }],
        });
        title = `Student Academic & Performance Report (${year})`;
        headers = ['Roll No', 'Name', 'Year', 'Sem', 'Sec', 'CGPA', 'Attendance %', 'Placement Status'];
        rows = students.map(s => [
          s.rollNumber,
          s.name,
          String(s.year),
          String(s.semester),
          s.section,
          String(s.cgpa),
          `${s.attendancePct}%`,
          s.placementStatus,
        ]);
        data = students.map(s => ({
          'Roll Number': s.rollNumber,
          Name: s.name,
          Email: s.email,
          Year: s.year,
          Semester: s.semester,
          Section: s.section,
          Batch: s.batch,
          CGPA: s.cgpa,
          'Attendance (%)': s.attendancePct,
          'Internship Status': s.internshipStatus,
          'Placement Status': s.placementStatus,
        }));
        break;

      case 'achievements':
        const achievements = await prisma.achievement.findMany({
          include: { student: true },
          orderBy: { date: 'desc' },
        });
        title = `Student Achievements & Laurels Report (${year})`;
        headers = ['Student', 'Roll No', 'Title', 'Category', 'Level', 'Position', 'Organization'];
        rows = achievements.map(a => [
          a.student.name,
          a.student.rollNumber,
          a.title,
          a.category,
          a.level,
          a.position,
          a.organization,
        ]);
        data = achievements.map(a => ({
          Student: a.student.name,
          'Roll Number': a.student.rollNumber,
          'Achievement Title': a.title,
          Category: a.category,
          'Event Name': a.eventName,
          Level: a.level,
          Position: a.position,
          Organization: a.organization,
          Date: a.date.toISOString().split('T')[0],
          'Academic Year': a.academicYear,
        }));
        break;

      case 'publications':
        const pubs = await prisma.publication.findMany({
          include: { faculty: true },
          orderBy: { publicationYear: 'desc' },
        });
        title = `Research Publications & Citations Report (${year})`;
        headers = ['Title', 'Authors', 'Type', 'Journal / Venue', 'Year', 'Indexing', 'Citations'];
        rows = pubs.map(p => [
          p.paperTitle,
          p.authors,
          p.publicationType,
          p.journalOrConference,
          String(p.publicationYear),
          p.indexing,
          String(p.citationCount),
        ]);
        data = pubs.map(p => ({
          'Paper Title': p.paperTitle,
          Authors: p.authors,
          'Faculty Lead': p.faculty?.name || 'N/A',
          Type: p.publicationType,
          'Journal / Conference': p.journalOrConference,
          Year: p.publicationYear,
          Indexing: p.indexing,
          DOI: p.doi || '',
          Publisher: p.publisher || '',
          Citations: p.citationCount,
        }));
        break;

      case 'placements':
        const placements = await prisma.placement.findMany({
          include: { student: true },
          orderBy: { packageLpa: 'desc' },
        });
        title = `Campus Placement & Salary Report (${year})`;
        headers = ['Student Name', 'Roll No', 'Company', 'Role', 'Package (LPA)', 'Placement Date'];
        rows = placements.map(p => [
          p.student.name,
          p.student.rollNumber,
          p.companyName,
          p.jobRole,
          `${p.packageLpa} LPA`,
          p.placementDate.toISOString().split('T')[0],
        ]);
        data = placements.map(p => ({
          'Student Name': p.student.name,
          'Roll Number': p.student.rollNumber,
          'Batch': p.student.batch,
          Company: p.companyName,
          'Job Role': p.jobRole,
          'Package (LPA)': p.packageLpa,
          'Placement Date': p.placementDate.toISOString().split('T')[0],
          'Internship Included': p.isInternshipIncluded ? 'Yes' : 'No',
        }));
        break;

      case 'research':
        const projects = await prisma.researchProject.findMany({
          include: { piFaculty: true },
          orderBy: { grantAmount: 'desc' },
        });
        title = `Sponsored Research & Grants Report (${year})`;
        headers = ['Project Title', 'PI Faculty', 'Domain', 'Funding Agency', 'Grant (Lakhs)', 'Status'];
        rows = projects.map(pr => [
          pr.projectTitle,
          pr.piFaculty.name,
          pr.domain,
          pr.fundingAgency,
          `Rs ${pr.grantAmount} L`,
          pr.status,
        ]);
        data = projects.map(pr => ({
          'Project Title': pr.projectTitle,
          'Principal Investigator': pr.piFaculty.name,
          'Co-Investigators': pr.coPiNames || '',
          Domain: pr.domain,
          'Funding Agency': pr.fundingAgency,
          'Grant Amount (Lakhs INR)': pr.grantAmount,
          Status: pr.status,
          'Start Date': pr.startDate.toISOString().split('T')[0],
        }));
        break;

      case 'accreditation':
        const criteria = await prisma.accreditationCriterion.findMany({
          include: { responsibleFaculty: true, evidences: true },
          orderBy: { criterionNumber: 'asc' },
        });
        title = `Accreditation Readiness & Evidence Audit Report (${year})`;
        headers = ['Criterion', 'Title', 'Category', 'Responsible Lead', 'Evidences', 'Progress', 'Status'];
        rows = criteria.map(c => [
          c.criterionNumber,
          c.title,
          c.category,
          c.responsibleFaculty?.name || 'Unassigned',
          `${c.evidences.length}/${c.requiredEvidenceCount}`,
          `${c.completionPercentage}%`,
          c.status,
        ]);
        data = criteria.map(c => ({
          'Criterion Number': c.criterionNumber,
          Title: c.title,
          Category: c.category,
          Requirement: c.requirement,
          'Responsible Faculty': c.responsibleFaculty?.name || 'Unassigned',
          'Uploaded Evidence': c.evidences.length,
          'Required Evidence': c.requiredEvidenceCount,
          'Completion (%)': c.completionPercentage,
          Status: c.status,
          'Due Date': c.dueDate.toISOString().split('T')[0],
        }));
        break;

      case 'kpis':
      default:
        const kpis = await prisma.kPI.findMany({ orderBy: { weight: 'desc' } });
        title = `Department Key Performance Indicator (KPI) Master Report (${year})`;
        headers = ['KPI Name', 'Category', 'Target', 'Current', 'Unit', 'Status'];
        rows = kpis.map(k => [
          k.name,
          k.category,
          String(k.targetValue),
          String(k.currentValue),
          k.unit,
          k.status,
        ]);
        data = kpis.map(k => ({
          'KPI Code': k.kpiCode,
          Name: k.name,
          Category: k.category,
          'Target Value': k.targetValue,
          'Current Value': k.currentValue,
          'Previous Period': k.previousValue,
          Unit: k.unit,
          Status: k.status,
          Weight: k.weight,
        }));
        break;
    }

    const fileName = `CSM_${mod.toUpperCase()}_REPORT_${new Date().toISOString().split('T')[0]}`;

    if (fmt === 'pdf') {
      generatePDFReport(title, `Academic Year: ${year}`, headers, rows, res, fileName);
    } else if (fmt === 'csv') {
      generateCSVReport(data, res, fileName);
    } else {
      generateExcelReport(title.substring(0, 31), data, res, fileName);
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
