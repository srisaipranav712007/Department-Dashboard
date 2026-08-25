import { Router } from 'express';
import { authenticateJWT, requireRole } from '../middleware/authMiddleware';
import { upload } from '../middleware/uploadMiddleware';

// Controllers
import * as AuthCtrl from '../controllers/authController';
import * as DashCtrl from '../controllers/dashboardController';
import * as FacultyCtrl from '../controllers/facultyController';
import * as ActivityCtrl from '../controllers/facultyActivityController';
import * as StudentCtrl from '../controllers/studentController';
import * as AchieveCtrl from '../controllers/achievementController';
import * as PubCtrl from '../controllers/publicationController';
import * as ResearchCtrl from '../controllers/researchController';
import * as PlacementCtrl from '../controllers/placementController';
import * as LabCtrl from '../controllers/laboratoryController';
import * as EventCtrl from '../controllers/eventController';
import * as AccredCtrl from '../controllers/accreditationController';
import * as KpiCtrl from '../controllers/kpiController';
import * as NotifCtrl from '../controllers/notificationController';
import * as ReportCtrl from '../controllers/reportController';
import * as AuditCtrl from '../controllers/auditController';
import * as SearchCtrl from '../controllers/searchController';
import * as UploadCtrl from '../controllers/uploadController';

const router = Router();

// ================= AUTH & USERS =================
router.post('/auth/login', AuthCtrl.login);
router.post('/auth/register', AuthCtrl.register);
router.get('/auth/me', authenticateJWT, AuthCtrl.getProfile);
router.post('/auth/switch-role', AuthCtrl.switchRoleDemo);
router.get('/users', authenticateJWT, requireRole(['ADMIN_HOD']), AuthCtrl.listUsers);

// ================= DASHBOARD & STATS =================
router.get('/dashboard/stats', DashCtrl.getDashboardStats);
router.get('/dashboard/analytics', DashCtrl.getDashboardAnalytics);

// ================= FACULTY & ACTIVITIES =================
router.get('/faculty', FacultyCtrl.getFacultyList);
router.get('/faculty/:id', FacultyCtrl.getFacultyById);
router.post('/faculty', authenticateJWT, requireRole(['ADMIN_HOD']), FacultyCtrl.createFaculty);
router.put('/faculty/:id', authenticateJWT, requireRole(['ADMIN_HOD']), FacultyCtrl.updateFaculty);
router.delete('/faculty/:id', authenticateJWT, requireRole(['ADMIN_HOD']), FacultyCtrl.deleteFaculty);

router.get('/faculty-activities', ActivityCtrl.getFacultyActivities);
router.post('/faculty-activities', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), ActivityCtrl.createFacultyActivity);
router.put('/faculty-activities/:id', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), ActivityCtrl.updateFacultyActivity);
router.delete('/faculty-activities/:id', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), ActivityCtrl.deleteFacultyActivity);

// ================= STUDENTS & ACHIEVEMENTS =================
router.get('/students', StudentCtrl.getStudents);
router.get('/students/:id', StudentCtrl.getStudentById);
router.post('/students', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), StudentCtrl.createStudent);
router.put('/students/:id', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), StudentCtrl.updateStudent);
router.delete('/students/:id', authenticateJWT, requireRole(['ADMIN_HOD']), StudentCtrl.deleteStudent);

router.get('/achievements', AchieveCtrl.getAchievements);
router.post('/achievements', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), AchieveCtrl.createAchievement);
router.put('/achievements/:id', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), AchieveCtrl.updateAchievement);
router.delete('/achievements/:id', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), AchieveCtrl.deleteAchievement);

// ================= PUBLICATIONS & RESEARCH =================
router.get('/publications', PubCtrl.getPublications);
router.post('/publications', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), PubCtrl.createPublication);
router.put('/publications/:id', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), PubCtrl.updatePublication);
router.delete('/publications/:id', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), PubCtrl.deletePublication);

router.get('/research', ResearchCtrl.getResearchProjects);
router.post('/research', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), ResearchCtrl.createResearchProject);
router.put('/research/:id', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), ResearchCtrl.updateResearchProject);
router.delete('/research/:id', authenticateJWT, requireRole(['ADMIN_HOD']), ResearchCtrl.deleteResearchProject);

// ================= PLACEMENTS =================
router.get('/placements', PlacementCtrl.getPlacements);
router.post('/placements', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), PlacementCtrl.createPlacement);
router.put('/placements/:id', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), PlacementCtrl.updatePlacement);
router.delete('/placements/:id', authenticateJWT, requireRole(['ADMIN_HOD']), PlacementCtrl.deletePlacement);

// ================= LABORATORIES & MAINTENANCE =================
router.get('/laboratories', LabCtrl.getLaboratories);
router.post('/laboratories', authenticateJWT, requireRole(['ADMIN_HOD']), LabCtrl.createLab);
router.put('/laboratories/:id', authenticateJWT, requireRole(['ADMIN_HOD']), LabCtrl.updateLab);
router.post('/lab-usage', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), LabCtrl.logLabUsage);
router.post('/lab-maintenance', authenticateJWT, LabCtrl.reportLabMaintenance);
router.put('/lab-maintenance/:id', authenticateJWT, requireRole(['ADMIN_HOD']), LabCtrl.updateLabMaintenance);

// ================= EVENTS =================
router.get('/events', EventCtrl.getEvents);
router.post('/events', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), EventCtrl.createEvent);
router.put('/events/:id', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), EventCtrl.updateEvent);
router.delete('/events/:id', authenticateJWT, requireRole(['ADMIN_HOD']), EventCtrl.deleteEvent);

// ================= ACCREDITATION =================
router.get('/accreditation', AccredCtrl.getAccreditationData);
router.post('/accreditation', authenticateJWT, requireRole(['ADMIN_HOD']), AccredCtrl.createCriterion);
router.put('/accreditation/:id', authenticateJWT, requireRole(['ADMIN_HOD']), AccredCtrl.updateCriterion);
router.post('/accreditation/evidence', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), AccredCtrl.uploadEvidence);
router.delete('/accreditation/evidence/:id', authenticateJWT, requireRole(['ADMIN_HOD', 'FACULTY']), AccredCtrl.deleteEvidence);

// ================= KPIS =================
router.get('/kpis', KpiCtrl.getKPIs);
router.put('/kpis/:id', authenticateJWT, requireRole(['ADMIN_HOD']), KpiCtrl.updateKPITarget);
router.post('/kpis/recalculate', authenticateJWT, requireRole(['ADMIN_HOD']), KpiCtrl.forceRecalculateKPIs);

// ================= NOTIFICATIONS =================
router.get('/notifications', NotifCtrl.getNotifications);
router.put('/notifications/:id/read', authenticateJWT, NotifCtrl.markNotificationAsRead);
router.put('/notifications/read-all', authenticateJWT, NotifCtrl.markAllNotificationsAsRead);
router.delete('/notifications/clear', authenticateJWT, requireRole(['ADMIN_HOD']), NotifCtrl.clearNotifications);

// ================= REPORTS =================
router.get('/reports/export', ReportCtrl.exportReport);

// ================= AUDIT LOGS =================
router.get('/audit-logs', authenticateJWT, requireRole(['ADMIN_HOD']), AuditCtrl.getAuditLogs);

// ================= SEARCH =================
router.get('/search', SearchCtrl.globalSearch);

// ================= FILE UPLOADS =================
router.post('/upload', authenticateJWT, upload.single('file'), UploadCtrl.handleFileUpload);

export default router;
