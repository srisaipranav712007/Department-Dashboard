export type UserRole = 'ADMIN_HOD' | 'FACULTY' | 'MANAGEMENT' | 'STUDENT';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department: string;
  avatar?: string;
  phone?: string;
  faculty?: Faculty;
}

export interface Faculty {
  id: string;
  facultyId: string;
  name: string;
  designation: string;
  qualification: string;
  specialization: string;
  email: string;
  phone?: string;
  joiningDate: string;
  experienceYears: number;
  department: string;
  bio?: string;
  officeRoom?: string;
  avatar?: string;
  _count?: {
    activities: number;
    publications: number;
    researchProjects: number;
  };
  activities?: FacultyActivity[];
  publications?: Publication[];
  researchProjects?: ResearchProject[];
}

export interface FacultyActivity {
  id: string;
  facultyId: string;
  faculty?: { id: string; name: string; designation: string; email: string };
  title: string;
  type: string;
  role?: string;
  organization: string;
  venue?: string;
  startDate: string;
  endDate?: string;
  academicYear: string;
  semester?: string;
  certificateUrl?: string;
  status: string;
  description?: string;
}

export interface Student {
  id: string;
  studentId: string;
  rollNumber: string;
  name: string;
  email: string;
  phone?: string;
  year: number;
  semester: number;
  section: string;
  batch: string;
  cgpa: number;
  attendancePct: number;
  internshipStatus: 'COMPLETED' | 'PURSUING' | 'NOT_STARTED';
  placementStatus: 'PLACED' | 'NOT_PLACED' | 'HIGHER_STUDIES' | 'NOT_ELIGIBLE';
  avatar?: string;
  _count?: {
    achievements: number;
    placements: number;
  };
  placements?: Array<{ companyName: string; packageLpa: number; jobRole: string }>;
  achievements?: Achievement[];
}

export interface Achievement {
  id: string;
  studentId: string;
  student?: {
    id: string;
    name: string;
    rollNumber: string;
    year: number;
    semester: number;
    section: string;
  };
  title: string;
  category: string;
  eventName: string;
  date: string;
  level: string;
  position: string;
  organization: string;
  certificateUrl?: string;
  description?: string;
  academicYear: string;
  verified: boolean;
}

export interface Publication {
  id: string;
  paperTitle: string;
  authors: string;
  facultyId?: string;
  faculty?: { id: string; name: string; designation: string };
  studentId?: string;
  student?: { id: string; name: string; rollNumber: string };
  journalOrConference: string;
  publicationType: string;
  publicationYear: number;
  academicYear: string;
  doi?: string;
  publisher?: string;
  indexing: string;
  citationCount: number;
  publicationUrl?: string;
  documentUrl?: string;
}

export interface ResearchProject {
  id: string;
  projectTitle: string;
  piFacultyId: string;
  piFaculty: { id: string; name: string; designation: string; specialization: string };
  coPiNames?: string;
  domain: string;
  fundingAgency: string;
  grantAmount: number;
  startDate: string;
  endDate?: string;
  academicYear: string;
  status: 'PROPOSED' | 'APPROVED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  description?: string;
  documentUrl?: string;
}

export interface Placement {
  id: string;
  studentId: string;
  student: {
    id: string;
    name: string;
    rollNumber: string;
    year: number;
    semester: number;
    cgpa: number;
    section: string;
    batch?: string;
  };
  companyName: string;
  jobRole: string;
  packageLpa: number;
  placementDate: string;
  academicYear: string;
  offerLetterUrl?: string;
  isInternshipIncluded: boolean;
}

export interface Laboratory {
  id: string;
  labCode: string;
  labName: string;
  location: string;
  capacity: number;
  totalWorkstations: number;
  availableHoursPerWeek: number;
  responsibleFacultyId?: string;
  responsibleFaculty?: { id: string; name: string; designation: string; email: string };
  equipmentList?: string;
  status: string;
  totalUsedHours?: number;
  availableHours?: number;
  utilizationPercentage?: number;
  openIssuesCount?: number;
  usages?: LabUsage[];
  maintenances?: LabMaintenance[];
}

export interface LabUsage {
  id: string;
  labId: string;
  lab?: Laboratory;
  facultyId?: string;
  faculty?: { name: string };
  subjectName: string;
  studentBatch: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  actualHoursUsed: number;
  academicYear: string;
  remarks?: string;
}

export interface LabMaintenance {
  id: string;
  labId: string;
  lab?: Laboratory;
  issueTitle: string;
  description?: string;
  reportedBy: string;
  reportedDate: string;
  resolvedDate?: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface DepartmentEvent {
  id: string;
  eventName: string;
  eventType: string;
  startDate: string;
  endDate?: string;
  venue: string;
  organizer: string;
  facultyCoordinatorId?: string;
  facultyCoordinator?: { id: string; name: string; designation: string };
  studentCoordinator?: string;
  participantsCount: number;
  externalParticipants: number;
  description?: string;
  outcome?: string;
  coverImageUrl?: string;
  documentsUrl?: string;
  academicYear: string;
  status: string;
}

export interface AccreditationCriterion {
  id: string;
  criterionNumber: string;
  title: string;
  category: string;
  requirement: string;
  responsibleFacultyId?: string;
  responsibleFaculty?: { id: string; name: string; designation: string; email: string };
  requiredEvidenceCount: number;
  uploadedEvidenceCount: number;
  dueDate: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'PENDING' | 'CRITICAL';
  completionPercentage: number;
  remarks?: string;
  evidences?: AccreditationEvidence[];
}

export interface AccreditationEvidence {
  id: string;
  criterionId: string;
  criterion?: AccreditationCriterion;
  title: string;
  documentType: string;
  fileUrl: string;
  uploadedBy: string;
  verified: boolean;
  uploadedAt: string;
}

export interface KPIItem {
  id: string;
  kpiCode: string;
  name: string;
  category: string;
  targetValue: number;
  currentValue: number;
  previousValue: number;
  unit: string;
  status: 'EXCELLENT' | 'GOOD' | 'WARNING' | 'CRITICAL';
  percentage: number;
  change: number;
  updatedAt: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalFaculty: number;
  studentAchievements: number;
  publicationsCount: number;
  activeResearchProjects: number;
  totalResearchFundingLakhs: number;
  placementPercentage: number;
  averagePackageLpa: number;
  highestPackageLpa: number;
  labUtilizationPercentage: number;
  eventsConducted: number;
  accreditationReadiness: number;
  overallKpiScore: number;
  facultyStudentRatio: string;
  totalEligiblePlacementStudents: number;
  placedStudentsCount: number;
  scopusIndexedCount: number;
  citationsTotal: number;
  kpis: KPIItem[];
}

export interface NotificationItem {
  id: string;
  userId?: string;
  title: string;
  message: string;
  category: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'DANGER';
  read: boolean;
  linkUrl?: string;
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  userId?: string;
  userName: string;
  role: string;
  action: string;
  module: string;
  recordId?: string;
  details?: string;
  ipAddress?: string;
  timestamp: string;
}
