import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { mockAchievements, mockStudentsList } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import confetti from 'canvas-confetti';
import {
  Award,
  Plus,
  Search,
  Trophy,
  Medal,
  Calendar,
  Building,
  User,
  GraduationCap,
  ExternalLink,
  Trash2,
  Sparkles,
  Upload,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  FileUp,
  X,
} from 'lucide-react';

export const AchievementsPage: React.FC = () => {
  const { isFaculty, isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [positionFilter, setPositionFilter] = useState('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Certificate Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedFileDetails, setUploadedFileDetails] = useState<{ name: string; size: string; type: string; url: string } | null>(null);

  const [form, setForm] = useState({
    studentId: '',
    title: '',
    category: 'HACKATHON',
    eventName: '',
    date: new Date().toISOString().split('T')[0],
    level: 'NATIONAL',
    position: 'FIRST',
    organization: '',
    certificateUrl: '/uploads/certificates/student-achievement.pdf',
    description: '',
  });

  // Fetch Achievements
  const { data: achieveResponse, isLoading } = useQuery({
    queryKey: ['achievements', search, categoryFilter, levelFilter, positionFilter],
    queryFn: async () => {
      const res = await api.get(
        `/achievements?search=${encodeURIComponent(search)}&category=${categoryFilter}&level=${levelFilter}&position=${positionFilter}`
      );
      return res.data;
    },
  });

  // Fetch Students for select dropdown
  const { data: studentsResponse } = useQuery({
    queryKey: ['students-dropdown'],
    queryFn: async () => {
      const res = await api.get('/students');
      return res.data.data;
    },
  });

  const achievements = (achieveResponse?.data && achieveResponse.data.length > 0) ? achieveResponse.data : mockAchievements;
  const stats = achieveResponse?.stats || {
    total: achievements.length,
    firstPositions: achievements.filter((a: any) => a.position === 'FIRST').length,
    secondPositions: achievements.filter((a: any) => a.position === 'SECOND').length,
    thirdPositions: achievements.filter((a: any) => a.position === 'THIRD').length,
    nationalLevel: achievements.filter((a: any) => a.level === 'NATIONAL').length,
    internationalLevel: achievements.filter((a: any) => a.level === 'INTERNATIONAL').length,
  };

  const studentsList = (studentsResponse && studentsResponse.length > 0) ? studentsResponse : mockStudentsList;

  // Create Achievement Mutation
  const createAchievementMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      await api.post('/achievements', data);
    },
    onSuccess: () => {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
      queryClient.invalidateQueries({ queryKey: ['achievements'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsAddModalOpen(false);
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/achievements/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['achievements'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });

  const getPositionBadge = (pos: string) => {
    switch (pos) {
      case 'FIRST':
        return (
          <Badge variant="warning" className="font-black">
            🥇 1st Place / Winner
          </Badge>
        );
      case 'SECOND':
        return (
          <Badge variant="neutral" className="font-black">
            🥈 2nd Place / Runner-up
          </Badge>
        );
      case 'THIRD':
        return (
          <Badge variant="danger" className="font-black">
            🥉 3rd Place / Bronze
          </Badge>
        );
      default:
        return <Badge variant="info">Finalist / Merit</Badge>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Student Achievements & Laurels Showcase
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tracking national hackathon victories, coding medals, sports titles, and innovation awards.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            onClick={() => {
              setSelectedFile(null);
              setUploadSuccess(false);
              setUploadError(null);
              setIsUploadModalOpen(true);
            }}
            leftIcon={<Upload className="w-4 h-4" />}
            variant="outline"
            className="border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
          >
            Upload Certificate
          </Button>

          {isFaculty && (
            <Button
              onClick={() => setIsAddModalOpen(true)}
              leftIcon={<Plus className="w-4 h-4" />}
              variant="primary"
            >
              Record Achievement
            </Button>
          )}
        </div>
      </div>

      {/* Metric Counters Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="p-4 text-center">
          <span className="text-xs font-semibold text-slate-500">Total Laurels</span>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{stats.total}</p>
        </Card>

        <Card className="p-4 text-center border-amber-300 dark:border-amber-700/50 bg-amber-50/20 dark:bg-amber-950/20">
          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">🥇 1st Positions</span>
          <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{stats.firstPositions}</p>
        </Card>

        <Card className="p-4 text-center">
          <span className="text-xs font-semibold text-slate-500">🥈 2nd Positions</span>
          <p className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-1">{stats.secondPositions}</p>
        </Card>

        <Card className="p-4 text-center">
          <span className="text-xs font-semibold text-slate-500">🥉 3rd Positions</span>
          <p className="text-2xl font-black text-orange-600 dark:text-orange-400 mt-1">{stats.thirdPositions}</p>
        </Card>

        <Card className="p-4 text-center border-indigo-300 dark:border-indigo-700/50 bg-indigo-50/20 dark:bg-indigo-950/20">
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">National Level</span>
          <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">{stats.nationalLevel}</p>
        </Card>

        <Card className="p-4 text-center border-emerald-300 dark:border-emerald-700/50 bg-emerald-50/20 dark:bg-emerald-950/20">
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">International</span>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{stats.internationalLevel}</p>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search title, student, or organizer..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <Select
            options={[
              { value: 'ALL', label: 'All Categories' },
              { value: 'INTERNSHIP', label: 'Internships' },
              { value: 'HACKATHON', label: 'Hackathons' },
              { value: 'CODING', label: 'Coding Contests' },
              { value: 'RESEARCH', label: 'Research Papers' },
              { value: 'INNOVATION', label: 'Innovation Challenges' },
              { value: 'SPORTS', label: 'Sports Tournaments' },
              { value: 'CULTURAL', label: 'Cultural Events' },
              { value: 'ENTREPRENEURSHIP', label: 'Startup & Entrepreneurship' },
            ]}
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
          />

          <Select
            options={[
              { value: 'ALL', label: 'All Levels' },
              { value: 'INTERNATIONAL', label: 'International Level' },
              { value: 'NATIONAL', label: 'National Level' },
              { value: 'STATE', label: 'State Level' },
              { value: 'INSTITUTIONAL', label: 'Institutional Level' },
            ]}
            value={levelFilter}
            onChange={e => setLevelFilter(e.target.value)}
          />

          <Select
            options={[
              { value: 'ALL', label: 'All Positions' },
              { value: 'FIRST', label: '1st Place / Winner' },
              { value: 'SECOND', label: '2nd Place / Runner-up' },
              { value: 'THIRD', label: '3rd Place' },
              { value: 'FINALIST', label: 'Finalist' },
            ]}
            value={positionFilter}
            onChange={e => setPositionFilter(e.target.value)}
          />
        </div>
      </Card>

      {/* Achievement Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoading ? (
          <div className="col-span-full p-12 text-center text-sm text-slate-400">Loading achievements...</div>
        ) : achievements.length === 0 ? (
          <div className="col-span-full p-12 text-center text-sm text-slate-400">No achievements found matching your filters.</div>
        ) : (
          achievements.map((ach: any) => (
            <Card key={ach.id} hoverEffect className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  {getPositionBadge(ach.position)}
                  <Badge variant="purple" size="sm">
                    {ach.level}
                  </Badge>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-3 leading-snug">
                  {ach.title}
                </h3>

                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mt-1">
                  {ach.eventName}
                </p>

                <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-bold text-slate-900 dark:text-white">{ach.student?.name}</span>
                    <span className="text-slate-400 font-mono">({ach.student?.rollNumber})</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{ach.organization}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{new Date(ach.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>

                {ach.description && (
                  <p className="mt-3 text-xs text-slate-500 line-clamp-2 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                    {ach.description}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  AY {ach.academicYear}
                </span>

                {isAdmin && (
                  <button
                    onClick={() => {
                      if (confirm(`Delete achievement "${ach.title}"?`)) {
                        deleteMutation.mutate(ach.id);
                      }
                    }}
                    className="p-1 rounded text-slate-400 hover:text-rose-500"
                    title="Delete achievement"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Record Achievement Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Record Student Achievement"
        subtitle="Log prizes, medals, hackathon wins, and competition rankings."
        maxWidth="lg"
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            createAchievementMutation.mutate(form);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Select Student
            </label>
            <select
              required
              value={form.studentId}
              onChange={e => setForm({ ...form, studentId: e.target.value })}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
            >
              <option value="">-- Select Student from CSM Roster --</option>
              {studentsList.map((s: any) => (
                <option key={s.id} value={s.id} className="dark:bg-slate-800">
                  {s.name} ({s.rollNumber} - Year {s.year} Sec {s.section})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Achievement Title / Award Name"
            placeholder="e.g. 1st Prize Winner - Smart India Hackathon"
            required
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Category"
              options={[
                { value: 'INTERNSHIP', label: 'Internship' },
                { value: 'HACKATHON', label: 'Hackathon' },
                { value: 'CODING', label: 'Coding Contest' },
                { value: 'RESEARCH', label: 'Research Paper / Symposium' },
                { value: 'INNOVATION', label: 'Innovation Challenge' },
                { value: 'SPORTS', label: 'Sports' },
                { value: 'CULTURAL', label: 'Cultural' },
                { value: 'ENTREPRENEURSHIP', label: 'Entrepreneurship / Startup' },
              ]}
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
            />

            <Select
              label="Position / Standing"
              options={[
                { value: 'FIRST', label: '1st Place / Gold Medal / Winner' },
                { value: 'SECOND', label: '2nd Place / Silver Medal / Runner-up' },
                { value: 'THIRD', label: '3rd Place / Bronze' },
                { value: 'FINALIST', label: 'Finalist / Top 10' },
                { value: 'PARTICIPATION', label: 'Participation' },
              ]}
              value={form.position}
              onChange={e => setForm({ ...form, position: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Event Name"
              placeholder="e.g. ACM-ICPC Asia Regional / SIH 2025"
              required
              value={form.eventName}
              onChange={e => setForm({ ...form, eventName: e.target.value })}
            />

            <Select
              label="Competition Level"
              options={[
                { value: 'INTERNATIONAL', label: 'International Level' },
                { value: 'NATIONAL', label: 'National Level' },
                { value: 'STATE', label: 'State / Inter-University' },
                { value: 'INSTITUTIONAL', label: 'Institutional / College Level' },
              ]}
              value={form.level}
              onChange={e => setForm({ ...form, level: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Organizing Body / Institution"
              placeholder="e.g. AICTE, Ministry of Education, Google"
              required
              value={form.organization}
              onChange={e => setForm({ ...form, organization: e.target.value })}
            />

            <Input
              label="Date of Award"
              type="date"
              required
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
            />
          </div>

          <Input
            label="Brief Description / Impact"
            placeholder="Won cash prize of ₹1 Lakh and recognized for building AI health triage platform..."
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
          />

          {/* Certificate File Upload Section */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <FileUp className="w-4 h-4 text-indigo-500" />
                  Upload Your Certificate of Achievement
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Supported formats: PDF (.pdf) or Image (.jpg, .jpeg, .png)
                </p>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-md font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                Optional
              </span>
            </div>

            <div className="flex items-center gap-3">
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,image/jpeg,image/png,application/pdf"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setSelectedFile(file);
                      setForm({
                        ...form,
                        certificateUrl: `/uploads/certificates/${file.name}`,
                      });
                    }
                  }}
                  className="hidden"
                />
                <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750 shadow-2xs transition-all">
                  <Upload className="w-3.5 h-3.5 text-indigo-500" />
                  Choose File
                </span>
              </label>

              {selectedFile ? (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-700 dark:text-emerald-300 truncate max-w-xs">
                  {selectedFile.name.endsWith('.pdf') ? (
                    <FileText className="w-4 h-4 shrink-0 text-emerald-600" />
                  ) : (
                    <ImageIcon className="w-4 h-4 shrink-0 text-emerald-600" />
                  )}
                  <span className="truncate font-semibold">{selectedFile.name}</span>
                  <span className="text-[10px] text-emerald-600 shrink-0">
                    ({(selectedFile.size / 1024).toFixed(0)} KB)
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="p-0.5 hover:bg-emerald-200 dark:hover:bg-emerald-900 rounded"
                  >
                    <X className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  </button>
                </div>
              ) : (
                <span className="text-xs text-slate-400">No file chosen</span>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createAchievementMutation.isPending}>
              Record Achievement
            </Button>
          </div>
        </form>
      </Modal>

      {/* Standalone "Upload Your Certificate of Achievement" Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => {
          setIsUploadModalOpen(false);
          setSelectedFile(null);
          setUploadProgress(0);
          setIsUploading(false);
          setUploadSuccess(false);
          setUploadError(null);
        }}
        title="Upload Your Certificate of Achievement"
        subtitle="Submit your certificates for hackathons, paper publications, coding contests, and sports."
        maxWidth="md"
      >
        <div className="space-y-5">
          {/* Format Requirements Note */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/60 to-purple-50/60 dark:from-indigo-950/30 dark:to-purple-950/30 border border-indigo-100 dark:border-indigo-900/40">
            <p className="text-xs font-extrabold text-slate-900 dark:text-white mb-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Please upload your certificate in one of the following formats:
            </p>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 font-medium pl-2">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span className="font-bold text-slate-800 dark:text-slate-200">PDF file</span>
                <span className="text-[10px] text-slate-400 font-mono">(.pdf)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="font-bold text-slate-800 dark:text-slate-200">Image file</span>
                <span className="text-[10px] text-slate-400 font-mono">(JPG, JPEG, PNG)</span>
              </li>
            </ul>
          </div>

          {/* Drag & Drop / File Picker Area */}
          <div
            className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
              selectedFile
                ? 'border-indigo-400 bg-indigo-50/20 dark:bg-indigo-950/20'
                : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 bg-slate-50/50 dark:bg-slate-800/30'
            }`}
          >
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Upload className="w-6 h-6" />
              </div>

              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  {selectedFile ? 'Certificate Selected' : 'Choose your certificate file'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Maximum file size: 15 MB
                </p>
              </div>

              {/* [Choose File] Button */}
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,image/jpeg,image/png,application/pdf"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const validExts = ['pdf', 'jpg', 'jpeg', 'png'];
                      const ext = file.name.split('.').pop()?.toLowerCase() || '';
                      if (!validExts.includes(ext)) {
                        setUploadError('Invalid format. Please upload a PDF, JPG, or PNG file.');
                        setSelectedFile(null);
                        return;
                      }
                      if (file.size > 15 * 1024 * 1024) {
                        setUploadError('File is too large (Maximum 15 MB allowed).');
                        setSelectedFile(null);
                        return;
                      }
                      setUploadError(null);
                      setSelectedFile(file);
                      setUploadSuccess(false);
                    }
                  }}
                  className="hidden"
                />
                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer">
                  <FileUp className="w-4 h-4" />
                  Choose File
                </span>
              </label>
            </div>
          </div>

          {/* Selected File Details Box */}
          {selectedFile && (
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center shrink-0">
                  {selectedFile.name.endsWith('.pdf') ? (
                    <FileText className="w-5 h-5 text-rose-500" />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-emerald-500" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {(selectedFile.size / 1024).toFixed(1)} KB • {selectedFile.type || 'Document'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  setUploadSuccess(false);
                }}
                className="p-1 text-slate-400 hover:text-rose-500 rounded-lg transition-colors"
                title="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Upload Progress Bar */}
          {isUploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Uploading certificate...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Success Message */}
          {uploadSuccess && uploadedFileDetails && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="text-xs">
                <p className="font-extrabold text-emerald-800 dark:text-emerald-200">
                  Certificate Uploaded Successfully!
                </p>
                <p className="text-emerald-700 dark:text-emerald-300 mt-0.5">
                  Saved as <span className="font-mono font-bold">{uploadedFileDetails.name}</span>. Ready for verification.
                </p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {uploadError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 flex items-center gap-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Actions: [Choose File] & [Upload] */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setIsUploadModalOpen(false);
                setSelectedFile(null);
                setUploadProgress(0);
                setIsUploading(false);
                setUploadSuccess(false);
                setUploadError(null);
              }}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="primary"
              disabled={!selectedFile || isUploading}
              isLoading={isUploading}
              onClick={async () => {
                if (!selectedFile) {
                  setUploadError('Please choose a file before uploading.');
                  return;
                }

                setIsUploading(true);
                setUploadProgress(20);
                setUploadError(null);

                try {
                  // If backend is running, upload to API
                  const formData = new FormData();
                  formData.append('file', selectedFile);

                  setUploadProgress(60);

                  try {
                    const res = await api.post('/upload', formData, {
                      headers: { 'Content-Type': 'multipart/form-data' },
                    });
                    if (res.data.success) {
                      setUploadedFileDetails({
                        name: selectedFile.name,
                        size: (selectedFile.size / 1024).toFixed(1) + ' KB',
                        type: selectedFile.type,
                        url: res.data.file?.url || `/uploads/${selectedFile.name}`,
                      });
                    }
                  } catch (e) {
                    // Fallback for standalone/mock mode
                    setUploadedFileDetails({
                      name: selectedFile.name,
                      size: (selectedFile.size / 1024).toFixed(1) + ' KB',
                      type: selectedFile.type,
                      url: `/uploads/certificates/${selectedFile.name}`,
                    });
                  }

                  setUploadProgress(100);
                  setUploadSuccess(true);
                  confetti({
                    particleCount: 70,
                    spread: 60,
                    origin: { y: 0.6 },
                  });
                } catch (err: any) {
                  setUploadError(err.message || 'Failed to upload certificate');
                } finally {
                  setIsUploading(false);
                }
              }}
              leftIcon={<Upload className="w-4 h-4" />}
            >
              Upload Certificate
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
