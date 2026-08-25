import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { mockFacultyList } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import {
  Users,
  Plus,
  Search,
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  Calendar,
  Award,
  BookOpen,
  FlaskConical,
  Edit2,
  Trash2,
  FileCheck,
  Building,
} from 'lucide-react';

export const FacultyPage: React.FC = () => {
  const { isAdmin, isFaculty } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [designationFilter, setDesignationFilter] = useState('ALL');
  const [selectedFaculty, setSelectedFaculty] = useState<any>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [activityFacultyId, setActivityFacultyId] = useState<string>('');

  // Form states for Faculty
  const [facultyForm, setFacultyForm] = useState({
    facultyId: '',
    name: '',
    designation: 'Assistant Professor',
    qualification: 'Ph.D.',
    specialization: '',
    email: '',
    phone: '',
    experienceYears: 5,
    bio: '',
    officeRoom: '',
  });

  // Form states for Activity
  const [activityForm, setActivityForm] = useState({
    title: '',
    type: 'FDP_ATTENDED',
    role: 'Participant',
    organization: '',
    venue: '',
    startDate: new Date().toISOString().split('T')[0],
    description: '',
  });

  // Fetch Faculty List
  const { data: facultyResponse, isLoading } = useQuery({
    queryKey: ['faculty', search, designationFilter],
    queryFn: async () => {
      const res = await api.get(`/faculty?search=${encodeURIComponent(search)}&designation=${designationFilter}`);
      return res.data;
    },
  });

  const facultyList = (facultyResponse?.data && facultyResponse.data.length > 0) ? facultyResponse.data : mockFacultyList;

  // Create Faculty Mutation
  const createFacultyMutation = useMutation({
    mutationFn: async (data: typeof facultyForm) => {
      await api.post('/faculty', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faculty'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsAddModalOpen(false);
    },
  });

  // Create Activity Mutation
  const createActivityMutation = useMutation({
    mutationFn: async (data: typeof activityForm & { facultyId: string }) => {
      await api.post('/faculty-activities', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faculty'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsActivityModalOpen(false);
    },
  });

  // Delete Faculty Mutation
  const deleteFacultyMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/faculty/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faculty'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });

  const designationOptions = [
    { value: 'ALL', label: 'All Designations' },
    { value: 'Professor & HOD', label: 'Professor & HOD' },
    { value: 'Professor', label: 'Professor' },
    { value: 'Associate Professor', label: 'Associate Professor' },
    { value: 'Assistant Professor (Senior Grade)', label: 'Assistant Professor (Senior Grade)' },
    { value: 'Assistant Professor', label: 'Assistant Professor' },
  ];

  const activityTypeOptions = [
    { value: 'FDP_ATTENDED', label: 'FDP Attended' },
    { value: 'FDP_CONDUCTED', label: 'FDP Conducted' },
    { value: 'WORKSHOP', label: 'Workshop' },
    { value: 'CONFERENCE', label: 'Conference' },
    { value: 'SEMINAR', label: 'Seminar' },
    { value: 'CERTIFICATION', label: 'Industry Certification' },
    { value: 'GUEST_LECTURE', label: 'Guest / Invited Lecture' },
    { value: 'MENTORING', label: 'Hackathon / Student Mentoring' },
    { value: 'ADMINISTRATIVE', label: 'Accreditation / Admin Role' },
    { value: 'INDUSTRY_INTERACTION', label: 'Industry Consultancy' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Faculty Directory & Activity Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage academic profiles, FDP participation, research contributions, and workload metrics.
          </p>
        </div>

        {isAdmin && (
          <Button
            onClick={() => setIsAddModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
            variant="primary"
          >
            Add New Faculty
          </Button>
        )}
      </div>

      {/* Filters & Search Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search faculty by name, specialization, or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="w-full sm:w-64">
            <Select
              options={designationOptions}
              value={designationFilter}
              onChange={e => setDesignationFilter(e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Faculty Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoading ? (
          <div className="col-span-full p-12 text-center text-sm text-slate-400">Loading faculty directory...</div>
        ) : facultyList.length === 0 ? (
          <div className="col-span-full p-12 text-center text-sm text-slate-400">No faculty members found matching your search.</div>
        ) : (
          facultyList.map((f: any) => (
            <Card key={f.id} hoverEffect className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white text-base font-bold shadow-md shadow-indigo-500/20">
                      {f.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                        {f.name}
                      </h3>
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                        {f.designation}
                      </p>
                    </div>
                  </div>

                  <Badge variant={f.designation.includes('HOD') ? 'purple' : 'neutral'} size="sm">
                    {f.facultyId}
                  </Badge>
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{f.qualification}</span>
                    <span className="text-slate-400">•</span>
                    <span className="truncate">{f.specialization}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate text-slate-500">{f.email}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{f.officeRoom || 'Department Block B'}</span>
                    <span className="text-slate-400">•</span>
                    <span>{f.experienceYears} Years Exp</span>
                  </div>
                </div>

                {/* Metrics Pill counters */}
                <div className="mt-4 grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-center">
                  <div>
                    <span className="block text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {f._count?.activities || 0}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Activities</span>
                  </div>
                  <div className="border-x border-slate-200 dark:border-slate-700">
                    <span className="block text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {f._count?.publications || 0}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Papers</span>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-amber-600 dark:text-amber-400">
                      {f._count?.researchProjects || 0}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Projects</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => {
                    setActivityFacultyId(f.id);
                    setIsActivityModalOpen(true);
                  }}
                >
                  Log Activity
                </Button>

                {isAdmin && (
                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete faculty member ${f.name}?`)) {
                        deleteFacultyMutation.mutate(f.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                    title="Delete faculty"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Add New Faculty Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Faculty Member"
        subtitle="Create a new faculty profile in the CSM Department."
        maxWidth="lg"
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            createFacultyMutation.mutate(facultyForm);
          }}
          className="space-y-4"
        >
          <Input
            label="Full Name"
            placeholder="Dr. John Doe"
            required
            value={facultyForm.name}
            onChange={e => setFacultyForm({ ...facultyForm, name: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Designation"
              options={designationOptions.filter(o => o.value !== 'ALL')}
              value={facultyForm.designation}
              onChange={e => setFacultyForm({ ...facultyForm, designation: e.target.value })}
            />
            <Input
              label="Qualification"
              placeholder="Ph.D. (IIT Madras)"
              required
              value={facultyForm.qualification}
              onChange={e => setFacultyForm({ ...facultyForm, qualification: e.target.value })}
            />
          </div>

          <Input
            label="Specialization / Domain"
            placeholder="e.g. Artificial Intelligence, Cryptography, Data Science"
            required
            value={facultyForm.specialization}
            onChange={e => setFacultyForm({ ...facultyForm, specialization: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Email Address"
              type="email"
              placeholder="faculty@csm.edu"
              required
              value={facultyForm.email}
              onChange={e => setFacultyForm({ ...facultyForm, email: e.target.value })}
            />
            <Input
              label="Phone Number"
              placeholder="+91 98765 43210"
              value={facultyForm.phone}
              onChange={e => setFacultyForm({ ...facultyForm, phone: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Experience (Years)"
              type="number"
              value={facultyForm.experienceYears}
              onChange={e => setFacultyForm({ ...facultyForm, experienceYears: Number(e.target.value) })}
            />
            <Input
              label="Office / Room"
              placeholder="Block B, Room 304"
              value={facultyForm.officeRoom}
              onChange={e => setFacultyForm({ ...facultyForm, officeRoom: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createFacultyMutation.isPending}>
              Save Faculty Member
            </Button>
          </div>
        </form>
      </Modal>

      {/* Log Activity Modal */}
      <Modal
        isOpen={isActivityModalOpen}
        onClose={() => setIsActivityModalOpen(false)}
        title="Log Faculty Activity"
        subtitle="Record FDPs, workshops, guest lectures, or certifications."
        maxWidth="lg"
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            createActivityMutation.mutate({ ...activityForm, facultyId: activityFacultyId });
          }}
          className="space-y-4"
        >
          <Select
            label="Activity Type"
            options={activityTypeOptions}
            value={activityForm.type}
            onChange={e => setActivityForm({ ...activityForm, type: e.target.value })}
          />

          <Input
            label="Activity / Program Title"
            placeholder="e.g. National FDP on Generative AI & Large Language Models"
            required
            value={activityForm.title}
            onChange={e => setActivityForm({ ...activityForm, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Role"
              placeholder="Participant / Resource Person / Coordinator"
              value={activityForm.role}
              onChange={e => setActivityForm({ ...activityForm, role: e.target.value })}
            />
            <Input
              label="Host Organization / Institute"
              placeholder="IIT Madras / IEEE / AICTE"
              required
              value={activityForm.organization}
              onChange={e => setActivityForm({ ...activityForm, organization: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Venue / Platform"
              placeholder="Chennai / Virtual"
              value={activityForm.venue}
              onChange={e => setActivityForm({ ...activityForm, venue: e.target.value })}
            />
            <Input
              label="Start Date"
              type="date"
              required
              value={activityForm.startDate}
              onChange={e => setActivityForm({ ...activityForm, startDate: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsActivityModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createActivityMutation.isPending}>
              Log Activity
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
