import { prisma } from '../config/prisma';
import { broadcastEvent } from './socketService';

export const recalculateAccreditationStats = async () => {
  const criteria = await prisma.accreditationCriterion.findMany({
    include: {
      evidences: true,
      responsibleFaculty: { select: { id: true, name: true, designation: true } },
    },
  });

  const now = new Date();
  let totalPctSum = 0;
  const categorized = {
    completed: 0,
    inProgress: 0,
    pending: 0,
    critical: 0,
  };

  const missingDocsList: any[] = [];

  for (const criterion of criteria) {
    const uploadedCount = criterion.evidences.length;
    const requiredCount = criterion.requiredEvidenceCount || 5;
    const pct = Math.min(100, Math.round((uploadedCount / requiredCount) * 100 * 10) / 10);

    let status = 'IN_PROGRESS';
    const isOverdue = new Date(criterion.dueDate) < now;

    if (pct >= 100) {
      status = 'COMPLETED';
      categorized.completed++;
    } else if (isOverdue || pct < 40) {
      status = 'CRITICAL';
      categorized.critical++;
      missingDocsList.push({
        id: criterion.id,
        criterionNumber: criterion.criterionNumber,
        title: criterion.title,
        missingCount: requiredCount - uploadedCount,
        responsibleFaculty: criterion.responsibleFaculty?.name || 'Unassigned',
        dueDate: criterion.dueDate,
        isOverdue,
      });
    } else if (pct < 75) {
      status = 'PENDING';
      categorized.pending++;
    } else {
      status = 'IN_PROGRESS';
      categorized.inProgress++;
    }

    totalPctSum += pct;

    await prisma.accreditationCriterion.update({
      where: { id: criterion.id },
      data: {
        uploadedEvidenceCount: uploadedCount,
        completionPercentage: pct,
        status,
      },
    });
  }

  const overallReadiness = criteria.length > 0
    ? Math.round((totalPctSum / criteria.length) * 10) / 10
    : 0;

  const result = {
    overallReadiness,
    totalCriteria: criteria.length,
    categorized,
    missingDocsCount: missingDocsList.length,
    criticalAlerts: missingDocsList,
    lastEvaluatedAt: new Date().toISOString(),
  };

  broadcastEvent('accreditation_updated', result);
  return result;
};
