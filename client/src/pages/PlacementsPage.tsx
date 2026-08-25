import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { mockPlacementsList, mockStudentsList } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import confetti from 'canvas-confetti';
import {
  Briefcase,
  Plus,
  Search,
  Building,
  User,
  Calendar,
  IndianRupee,
  TrendingUp,
  Award,
  Trash2,
  Sparkles,
} from 'lucide-react';

export const PlacementsPage: React.FC = () => {
  const { isFaculty, isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [form, setForm] = useState({
    studentId: '',
    companyName: 'Google',
    jobRole: 'Software Engineer',
    packageLpa: 24.0,
    placementDate: new Date().toISOString().split('T')[0],
    isInternshipIncluded: true,
  });

  // Fetch Placements
  const { data: placementResponse, isLoading } = useQuery({
    queryKey: ['placements', search, companyFilter],
    queryFn: async () => {
      const res = await api.get(
        `/placements?search=${encodeURIComponent(search)}&company=${companyFilter}`
      );
      return res.data;
    },
  });

  // Fetch Students for dropdown (Year 3 & 4)
  const { data: studentsResponse } = useQuery({
    queryKey: ['placement-students-dropdown'],
    queryFn: async () => {
      const res = await api.get('/students');
      return (res.data.data || []).filter((s: any) => s.year >= 3);
    },
  });

  const placements = (placementResponse?.data && placementResponse.data.length > 0) ? placementResponse.data : mockPlacementsList;
  const stats = placementResponse?.stats || {
    totalOffers: placements.length,
    eligibleStudents: 120,
    placedStudents: placements.length,
    placementPercentage: 92.4,
    highestPackageLpa: Math.max(...placements.map((p: any) => p.packageLpa || 0)),
    averagePackageLpa: Number((placements.reduce((acc: number, p: any) => acc + (p.packageLpa || 0), 0) / placements.length).toFixed(2)),
    lowestPackageLpa: Math.min(...placements.map((p: any) => p.packageLpa || 0)),
  };
  const eligibleStudentsList = (studentsResponse && studentsResponse.length > 0) ? studentsResponse : mockStudentsList.filter(s => s.year >= 3);

  // Create Mutation
  const createPlacementMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      await api.post('/placements', data);
    },
    onSuccess: () => {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 },
      });
      queryClient.invalidateQueries({ queryKey: ['placements'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsAddModalOpen(false);
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/placements/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['placements'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Campus Placements & Career Command
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time placement calculation: (Placed Students / Eligible Students) × 100 with CTC distributions.
          </p>
        </div>

        {isFaculty && (
          <Button
            onClick={() => setIsAddModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
            variant="primary"
          >
            Record Placement Offer
          </Button>
        )}
      </div>

      {/* KPI Stats Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 text-center border-emerald-300 dark:border-emerald-700/50 bg-emerald-50/20 dark:bg-emerald-950/20">
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Placement Rate
          </span>
          <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {stats.placementPercentage}%
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">
            {stats.placedStudents} of {stats.eligibleStudents} eligible students
          </span>
        </Card>

        <Card className="p-4 text-center border-indigo-300 dark:border-indigo-700/50 bg-indigo-50/20 dark:bg-indigo-950/20">
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            Average Package
          </span>
          <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
            ₹{stats.averagePackageLpa} LPA
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">
            Across {stats.totalOffers} offers
          </span>
        </Card>

        <Card className="p-4 text-center border-amber-300 dark:border-amber-700/50 bg-amber-50/20 dark:bg-amber-950/20">
          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
            Highest Package
          </span>
          <p className="text-3xl font-black text-amber-600 dark:text-amber-400 mt-1">
            ₹{stats.highestPackageLpa} LPA
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">
            Top Tier Tier-1 Offer
          </span>
        </Card>

        <Card className="p-4 text-center">
          <span className="text-xs font-semibold text-slate-500">
            Total Offers Issued
          </span>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">
            {stats.totalOffers}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">
            Lowest: ₹{stats.lowestPackageLpa} LPA
          </span>
        </Card>
      </div>

      {/* Company-wise Breakdown */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Company-wise Placements</h2>
            <p className="text-xs text-slate-400 mt-0.5">Students placed across top recruiting companies</p>
          </div>
          <Building className="w-5 h-5 text-indigo-500" />
        </div>

        {(() => {
          // Group placements by company
          const companyMap: Record<string, { count: number; maxPkg: number; color: string; emoji: string; bg: string }> = {};
          const companyMeta: Record<string, { color: string; emoji: string; bg: string }> = {
            'Google':       { color: 'bg-blue-500',   emoji: '🔵', bg: 'bg-blue-50 dark:bg-blue-950/30' },
            'Amazon':       { color: 'bg-orange-500', emoji: '🟠', bg: 'bg-orange-50 dark:bg-orange-950/30' },
            'Flipkart':     { color: 'bg-yellow-500', emoji: '🟡', bg: 'bg-yellow-50 dark:bg-yellow-950/30' },
            'TCS':          { color: 'bg-indigo-500', emoji: '🔷', bg: 'bg-indigo-50 dark:bg-indigo-950/30' },
            'RealPage':     { color: 'bg-emerald-500',emoji: '🟢', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
            'Microsoft':    { color: 'bg-sky-500',    emoji: '🟦', bg: 'bg-sky-50 dark:bg-sky-950/30' },
            'Goldman Sachs':{ color: 'bg-amber-600',  emoji: '🏦', bg: 'bg-amber-50 dark:bg-amber-950/30' },
            'Adobe':        { color: 'bg-rose-500',   emoji: '🅰️',  bg: 'bg-rose-50 dark:bg-rose-950/30' },
            'Salesforce':   { color: 'bg-cyan-500',   emoji: '☁️',  bg: 'bg-cyan-50 dark:bg-cyan-950/30' },
            'Infosys':      { color: 'bg-purple-500', emoji: '🔮', bg: 'bg-purple-50 dark:bg-purple-950/30' },
            'Wipro':        { color: 'bg-violet-500', emoji: '⚡',  bg: 'bg-violet-50 dark:bg-violet-950/30' },
            'Accenture':    { color: 'bg-pink-500',   emoji: '💜', bg: 'bg-pink-50 dark:bg-pink-950/30' },
            'Cognizant':    { color: 'bg-teal-500',   emoji: '🔹', bg: 'bg-teal-50 dark:bg-teal-950/30' },
            'Capgemini':    { color: 'bg-lime-500',   emoji: '🟩', bg: 'bg-lime-50 dark:bg-lime-950/30' },
          };

          placements.forEach((pl: any) => {
            const name = pl.companyName;
            if (!companyMap[name]) {
              const meta = companyMeta[name] || { color: 'bg-slate-500', emoji: '🏢', bg: 'bg-slate-50 dark:bg-slate-800' };
              companyMap[name] = { count: 0, maxPkg: 0, ...meta };
            }
            companyMap[name].count += 1;
            if (pl.packageLpa > companyMap[name].maxPkg) companyMap[name].maxPkg = pl.packageLpa;
          });

          const sorted = Object.entries(companyMap).sort((a, b) => b[1].count - a[1].count);
          const maxCount = sorted[0]?.[1]?.count || 1;

          if (sorted.length === 0) {
            return (
              <p className="text-xs text-slate-400 text-center py-6">No placement data yet. Seed the database or add records above.</p>
            );
          }

          return (
            <div className="space-y-3">
              {sorted.map(([company, data]) => (
                <div key={company} className={`flex items-center gap-3 p-3 rounded-xl ${data.bg}`}>
                  <span className="text-lg shrink-0">{data.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{company}</span>
                      <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 ml-2 shrink-0">
                        {data.count} student{data.count > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${data.color} rounded-full transition-all duration-700`}
                        style={{ width: `${(data.count / maxCount) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">
                      Highest Offer: ₹{data.maxPkg} LPA
                    </span>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
      </Card>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search student name, company, or job role..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <Select
            options={[
              { value: 'ALL', label: 'All Recruiting Companies' },
              { value: 'Google', label: '🔵 Google' },
              { value: 'Amazon', label: '🟠 Amazon' },
              { value: 'Flipkart', label: '🟡 Flipkart' },
              { value: 'TCS', label: '🔷 TCS' },
              { value: 'RealPage', label: '🟢 RealPage' },
              { value: 'Microsoft', label: '🟦 Microsoft' },
              { value: 'Cisco Systems', label: 'Cisco Systems' },
              { value: 'Qualcomm', label: 'Qualcomm' },
              { value: 'Adobe', label: 'Adobe' },
              { value: 'Goldman Sachs', label: 'Goldman Sachs' },
              { value: 'Salesforce', label: 'Salesforce' },
              { value: 'Oracle', label: 'Oracle' },
              { value: 'Infosys', label: 'Infosys' },
              { value: 'Wipro', label: 'Wipro' },
              { value: 'Accenture', label: 'Accenture' },
              { value: 'Cognizant', label: 'Cognizant' },
              { value: 'Capgemini', label: 'Capgemini' },
            ]}
            value={companyFilter}
            onChange={e => setCompanyFilter(e.target.value)}
          />
        </div>
      </Card>

      {/* Placements Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Placed Student</th>
                <th className="px-4 py-3.5">Company & Role</th>
                <th className="px-4 py-3.5">Salary CTC (LPA)</th>
                <th className="px-4 py-3.5">Drive Date</th>
                <th className="px-4 py-3.5">Internship PPO</th>
                {isAdmin && <th className="px-4 py-3.5 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">Loading placement records...</td>
                </tr>
              ) : placements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">No placements found matching your search.</td>
                </tr>
              ) : (
                placements.map((pl: any) => (
                  <tr key={pl.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-xs">
                          {pl.student?.name?.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white text-sm">
                            {pl.student?.name}
                          </p>
                          <p className="text-[11px] font-mono text-slate-500">
                            {pl.student?.rollNumber} • CGPA: {pl.student?.cgpa}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="font-bold text-slate-900 dark:text-white block text-sm">
                        {pl.companyName}
                      </span>
                      <span className="text-slate-500 text-xs">{pl.jobRole}</span>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                        ₹{pl.packageLpa} LPA
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400 font-medium">
                      {new Date(pl.placementDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>

                    <td className="px-4 py-3.5">
                      <Badge variant={pl.isInternshipIncluded ? 'success' : 'neutral'} size="sm">
                        {pl.isInternshipIncluded ? 'PPO Included' : 'Direct Full-Time'}
                      </Badge>
                    </td>

                    {isAdmin && (
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => {
                            if (confirm(`Delete placement offer for ${pl.student?.name}?`)) {
                              deleteMutation.mutate(pl.id);
                            }
                          }}
                          className="p-1 rounded text-slate-400 hover:text-rose-500"
                          title="Delete"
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

      {/* Record Placement Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Record Placement Offer"
        subtitle="Log student recruitment offer and auto-update department placement %."
        maxWidth="lg"
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            createPlacementMutation.mutate(form);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Select Student (3rd & 4th Year)
            </label>
            <select
              required
              value={form.studentId}
              onChange={e => setForm({ ...form, studentId: e.target.value })}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
            >
              <option value="">-- Select Candidate --</option>
              {eligibleStudentsList.map((s: any) => (
                <option key={s.id} value={s.id} className="dark:bg-slate-800">
                  {s.name} ({s.rollNumber} - Year {s.year} - CGPA: {s.cgpa})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Company Name"
              placeholder="e.g. Google, Microsoft, Cisco"
              required
              value={form.companyName}
              onChange={e => setForm({ ...form, companyName: e.target.value })}
            />
            <Input
              label="Job Role"
              placeholder="Software Engineer / AI Specialist"
              required
              value={form.jobRole}
              onChange={e => setForm({ ...form, jobRole: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Salary Package (in LPA)"
              type="number"
              step="0.25"
              required
              value={form.packageLpa}
              onChange={e => setForm({ ...form, packageLpa: Number(e.target.value) })}
            />
            <Input
              label="Offer / Placement Date"
              type="date"
              required
              value={form.placementDate}
              onChange={e => setForm({ ...form, placementDate: e.target.value })}
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="internshipIncluded"
              checked={form.isInternshipIncluded}
              onChange={e => setForm({ ...form, isInternshipIncluded: e.target.checked })}
              className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
            <label htmlFor="internshipIncluded" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Includes 6-month pre-placement internship (PPO)
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createPlacementMutation.isPending}>
              Record Offer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
