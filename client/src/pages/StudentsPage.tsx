import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { mockStudentsList } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import {
  GraduationCap,
  Plus,
  Search,
  Mail,
  Phone,
  Award,
  CheckCircle2,
  Clock,
  Briefcase,
  Trash2,
  SlidersHorizontal,
} from 'lucide-react';

export const StudentsPage: React.FC = () => {
  const { isAdmin, isFaculty } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [placementFilter, setPlacementFilter] = useState('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [studentForm, setStudentForm] = useState({
    rollNumber: '',
    name: '',
    email: '',
    phone: '',
    year: 1,
    semester: 1,
    section: 'A',
    batch: '2024-2028',
    cgpa: 8.5,
    attendancePct: 88,
    internshipStatus: 'NOT_STARTED',
    placementStatus: 'NOT_PLACED',
  });

  // Fetch Students
  const { data: studentsResponse, isLoading } = useQuery({
    queryKey: ['students', search, yearFilter, sectionFilter, placementFilter],
    queryFn: async () => {
      const res = await api.get(
        `/students?search=${encodeURIComponent(search)}&year=${yearFilter}&section=${sectionFilter}&placementStatus=${placementFilter}`
      );
      return res.data;
    },
  });

  // Use API data when available, otherwise fall back to the local mock roster
  const rawStudents = studentsResponse?.data || [];
  const baseStudents = rawStudents.length > 0 ? rawStudents : mockStudentsList;

  // Apply client-side filtering (needed when using local mock data)
  const students = useMemo(() => {
    let list = baseStudents;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (s: any) =>
          s.name?.toLowerCase().includes(q) ||
          s.rollNumber?.toLowerCase().includes(q) ||
          s.email?.toLowerCase().includes(q)
      );
    }
    if (yearFilter !== 'ALL') {
      list = list.filter((s: any) => String(s.year) === yearFilter);
    }
    if (sectionFilter !== 'ALL') {
      list = list.filter((s: any) => s.section === sectionFilter);
    }
    if (placementFilter !== 'ALL') {
      list = list.filter((s: any) => s.placementStatus === placementFilter);
    }
    return list;
  }, [baseStudents, search, yearFilter, sectionFilter, placementFilter]);

  // Create Student Mutation
  const createStudentMutation = useMutation({
    mutationFn: async (data: typeof studentForm) => {
      await api.post('/students', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsAddModalOpen(false);
    },
  });

  // Delete Student Mutation
  const deleteStudentMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/students/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });

  const getPlacementBadge = (status: string) => {
    switch (status) {
      case 'PLACED':
        return <Badge variant="success">Placed</Badge>;
      case 'HIGHER_STUDIES':
        return <Badge variant="purple">Higher Studies</Badge>;
      case 'NOT_ELIGIBLE':
        return <Badge variant="neutral">Not Eligible</Badge>;
      default:
        return <Badge variant="warning">Seeking Placement</Badge>;
    }
  };

  const getInternshipBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <Badge variant="success" size="sm">Completed</Badge>;
      case 'PURSUING':
        return <Badge variant="info" size="sm">Pursuing</Badge>;
      default:
        return <Badge variant="neutral" size="sm">Not Started</Badge>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Student Management & Academic Roster
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track student cohorts, GPA standings, attendance distributions, internships, and career readiness.
          </p>
        </div>

        {isFaculty && (
          <Button
            onClick={() => setIsAddModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
            variant="primary"
          >
            Enroll New Student
          </Button>
        )}
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by Roll No, Name, Email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <Select
            options={[
              { value: 'ALL', label: 'All Academic Years' },
              { value: '4', label: 'Year 4 (Final Year)' },
              { value: '3', label: 'Year 3 (Pre-Final)' },
              { value: '2', label: 'Year 2 (Sophomore)' },
              { value: '1', label: 'Year 1 (Freshman)' },
            ]}
            value={yearFilter}
            onChange={e => setYearFilter(e.target.value)}
          />

          <Select
            options={[
              { value: 'ALL', label: 'All Sections' },
              { value: 'A', label: 'Section A' },
              { value: 'B', label: 'Section B' },
            ]}
            value={sectionFilter}
            onChange={e => setSectionFilter(e.target.value)}
          />

          <Select
            options={[
              { value: 'ALL', label: 'All Placement Statuses' },
              { value: 'PLACED', label: 'Placed' },
              { value: 'NOT_PLACED', label: 'Not Placed' },
              { value: 'HIGHER_STUDIES', label: 'Higher Studies' },
            ]}
            value={placementFilter}
            onChange={e => setPlacementFilter(e.target.value)}
          />
        </div>
      </Card>

      {/* Student Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Student / Roll Number</th>
                <th className="px-4 py-3.5">Cohort & Section</th>
                <th className="px-4 py-3.5">CGPA</th>
                <th className="px-4 py-3.5">Attendance</th>
                <th className="px-4 py-3.5">Internship</th>
                <th className="px-4 py-3.5">Placement Status</th>
                {isAdmin && <th className="px-4 py-3.5 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">Loading student directory...</td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">No students found matching your filters.</td>
                </tr>
              ) : (
                students.map((s: any) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 text-xs">
                          {s.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{s.name}</p>
                          <p className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">{s.rollNumber}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Year {s.year} (Sem {s.semester})
                      </span>
                      <span className="text-slate-400 block text-[11px]">
                        Sec {s.section} • {s.batch}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className={`font-black text-sm ${s.cgpa >= 8.5 ? 'text-emerald-600 dark:text-emerald-400' : s.cgpa >= 7.0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-amber-500'}`}>
                        {s.cgpa.toFixed(2)}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{s.attendancePct}%</span>
                        <div className="w-16 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${s.attendancePct >= 85 ? 'bg-emerald-500' : s.attendancePct >= 75 ? 'bg-amber-500' : 'bg-rose-500'}`}
                            style={{ width: `${s.attendancePct}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      {getInternshipBadge(s.internshipStatus)}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="space-y-0.5">
                        {getPlacementBadge(s.placementStatus)}
                        {s.placements && s.placements.length > 0 && (
                          <p className="text-[10px] text-slate-500 truncate">
                            {s.placements[0].companyName} ({s.placements[0].packageLpa} LPA)
                          </p>
                        )}
                      </div>
                    </td>

                    {isAdmin && (
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => {
                            if (confirm(`Remove student ${s.name} (${s.rollNumber})?`)) {
                              deleteStudentMutation.mutate(s.id);
                            }
                          }}
                          className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="Delete student"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Enroll Student Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Enroll New Student"
        subtitle="Register a new student into the CSM Department database."
        maxWidth="lg"
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            createStudentMutation.mutate(studentForm);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Roll Number"
              placeholder="e.g. 24CSM001"
              required
              value={studentForm.rollNumber}
              onChange={e => setStudentForm({ ...studentForm, rollNumber: e.target.value })}
            />
            <Input
              label="Full Name"
              placeholder="Student Name"
              required
              value={studentForm.name}
              onChange={e => setStudentForm({ ...studentForm, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Email Address"
              type="email"
              placeholder="student@csm.edu"
              required
              value={studentForm.email}
              onChange={e => setStudentForm({ ...studentForm, email: e.target.value })}
            />
            <Input
              label="Phone Number"
              placeholder="+91 98765 43210"
              value={studentForm.phone}
              onChange={e => setStudentForm({ ...studentForm, phone: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-4 gap-3">
            <Select
              label="Year"
              options={[
                { value: '1', label: 'Year 1' },
                { value: '2', label: 'Year 2' },
                { value: '3', label: 'Year 3' },
                { value: '4', label: 'Year 4' },
              ]}
              value={String(studentForm.year)}
              onChange={e => setStudentForm({ ...studentForm, year: Number(e.target.value) })}
            />
            <Select
              label="Semester"
              options={[
                { value: '1', label: 'Sem 1' },
                { value: '2', label: 'Sem 2' },
                { value: '3', label: 'Sem 3' },
                { value: '4', label: 'Sem 4' },
                { value: '5', label: 'Sem 5' },
                { value: '6', label: 'Sem 6' },
                { value: '7', label: 'Sem 7' },
                { value: '8', label: 'Sem 8' },
              ]}
              value={String(studentForm.semester)}
              onChange={e => setStudentForm({ ...studentForm, semester: Number(e.target.value) })}
            />
            <Select
              label="Section"
              options={[
                { value: 'A', label: 'Sec A' },
                { value: 'B', label: 'Sec B' },
              ]}
              value={studentForm.section}
              onChange={e => setStudentForm({ ...studentForm, section: e.target.value })}
            />
            <Input
              label="Batch"
              placeholder="2024-2028"
              value={studentForm.batch}
              onChange={e => setStudentForm({ ...studentForm, batch: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Initial CGPA (0.0 - 10.0)"
              type="number"
              step="0.1"
              value={studentForm.cgpa}
              onChange={e => setStudentForm({ ...studentForm, cgpa: Number(e.target.value) })}
            />
            <Input
              label="Attendance % (0 - 100)"
              type="number"
              value={studentForm.attendancePct}
              onChange={e => setStudentForm({ ...studentForm, attendancePct: Number(e.target.value) })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createStudentMutation.isPending}>
              Enroll Student
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
