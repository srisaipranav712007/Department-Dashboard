import { Request, Response } from 'express';
import { prisma } from '../config/prisma';

export const globalSearch = async (req: Request, res: Response): Promise<void> => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q || q.length < 2) {
      res.json({ success: true, results: [] });
      return;
    }

    const [faculty, students, publications, projects, achievements, events, placements] = await Promise.all([
      prisma.faculty.findMany({
        where: {
          OR: [
            { name: { contains: q } },
            { email: { contains: q } },
            { specialization: { contains: q } },
          ],
        },
        take: 5,
        select: { id: true, name: true, designation: true, specialization: true },
      }),
      prisma.student.findMany({
        where: {
          OR: [
            { name: { contains: q } },
            { rollNumber: { contains: q } },
            { email: { contains: q } },
          ],
        },
        take: 5,
        select: { id: true, name: true, rollNumber: true, year: true, section: true },
      }),
      prisma.publication.findMany({
        where: {
          OR: [
            { paperTitle: { contains: q } },
            { authors: { contains: q } },
            { journalOrConference: { contains: q } },
          ],
        },
        take: 5,
        select: { id: true, paperTitle: true, authors: true, publicationYear: true, indexing: true },
      }),
      prisma.researchProject.findMany({
        where: {
          OR: [
            { projectTitle: { contains: q } },
            { fundingAgency: { contains: q } },
            { domain: { contains: q } },
          ],
        },
        take: 5,
        select: { id: true, projectTitle: true, fundingAgency: true, grantAmount: true, status: true },
      }),
      prisma.achievement.findMany({
        where: {
          OR: [
            { title: { contains: q } },
            { eventName: { contains: q } },
            { organization: { contains: q } },
          ],
        },
        take: 5,
        select: { id: true, title: true, position: true, level: true, eventName: true },
      }),
      prisma.departmentEvent.findMany({
        where: {
          OR: [
            { eventName: { contains: q } },
            { eventType: { contains: q } },
            { venue: { contains: q } },
          ],
        },
        take: 5,
        select: { id: true, eventName: true, eventType: true, startDate: true },
      }),
      prisma.placement.findMany({
        where: {
          OR: [
            { companyName: { contains: q } },
            { jobRole: { contains: q } },
          ],
        },
        take: 5,
        include: { student: { select: { name: true, rollNumber: true } } },
      }),
    ]);

    const results = [
      ...faculty.map(f => ({ type: 'Faculty', title: f.name, subtitle: `${f.designation} • ${f.specialization}`, link: '/faculty', id: f.id })),
      ...students.map(s => ({ type: 'Student', title: s.name, subtitle: `Roll: ${s.rollNumber} • Year ${s.year}-${s.section}`, link: '/students', id: s.id })),
      ...publications.map(p => ({ type: 'Publication', title: p.paperTitle, subtitle: `${p.indexing} (${p.publicationYear})`, link: '/publications', id: p.id })),
      ...projects.map(pr => ({ type: 'Research', title: pr.projectTitle, subtitle: `${pr.fundingAgency} • ₹${pr.grantAmount}L (${pr.status})`, link: '/research', id: pr.id })),
      ...achievements.map(a => ({ type: 'Achievement', title: a.title, subtitle: `${a.position} • ${a.eventName} (${a.level})`, link: '/achievements', id: a.id })),
      ...events.map(e => ({ type: 'Event', title: e.eventName, subtitle: `${e.eventType} • ${new Date(e.startDate).toLocaleDateString()}`, link: '/events', id: e.id })),
      ...placements.map(pl => ({ type: 'Placement', title: pl.student.name, subtitle: `${pl.companyName} (${pl.packageLpa} LPA)`, link: '/placements', id: pl.id })),
    ];

    res.json({ success: true, count: results.length, data: results });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
