import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { mockResearchProjects, mockFacultyList } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import {
  FlaskConical,
  Plus,
  Search,
  Building,
  User,
  Calendar,
  IndianRupee,
  CheckCircle2,
  Clock,
  Trash2,
  ExternalLink,
} from 'lucide-react';

export const ResearchPage: React.FC = () => {
  const { isFaculty, isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [agencyFilter, setAgencyFilter] = useState('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [form, setForm] = useState({
    projectTitle: '',
    piFacultyId: '',
    coPiNames: '',
    domain: 'Artificial Intelligence & Deep Learning',
    fundingAgency: 'DST - SERB',
    grantAmount: 25.0,
    startDate: new Date().toISOString().split('T')[0],
    status: 'ACTIVE',
    description: '',
  });

  // Fetch Projects
  const { data: researchResponse, isLoading } = useQuery({
    queryKey: ['research', search, statusFilter, agencyFilter],
    queryFn: async () => {
      const res = await api.get(
        `/research?search=${encodeURIComponent(search)}&status=${statusFilter}&fundingAgency=${agencyFilter}`
      );
      return res.data;
    },
  });

  // Fetch Faculty dropdown
  const { data: facultyResponse } = useQuery({
    queryKey: ['faculty-dropdown'],
    queryFn: async () => {
      const res = await api.get('/faculty');
      return res.data.data;
    },
  });

  const projects = (researchResponse?.data && researchResponse.data.length > 0) ? researchResponse.data : mockResearchProjects;
  const stats = researchResponse?.stats || {
    totalProjects: projects.length,
    activeProjects: projects.filter((r: any) => r.status === 'ACTIVE').length,
    completedProjects: projects.filter((r: any) => r.status === 'COMPLETED').length,
    totalFundingLakhs: Number((projects.reduce((acc: number, r: any) => acc + (r.grantAmount || 0), 0) / 100000).toFixed(1)),
  };
  const facultyList = (facultyResponse && facultyResponse.length > 0) ? facultyResponse : mockFacultyList;

  // Create Mutation
  const createProjectMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      await api.post('/research', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['research'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsAddModalOpen(false);
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/research/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['research'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge variant="success">● Active Grant</Badge>;
      case 'COMPLETED':
        return <Badge variant="info">Completed</Badge>;
      case 'PROPOSED':
        return <Badge variant="warning">Under Review</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Sponsored Research Projects & Grants
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tracking external research grants funded by DST, SERB, AICTE, DRDO, ICMR, and corporate sponsors.
          </p>
        </div>

        {isFaculty && (
          <Button
            onClick={() => setIsAddModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
            variant="primary"
          >
            Add Research Grant
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <span className="text-xs font-semibold text-slate-500">Total Projects</span>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{stats.totalProjects}</p>
        </Card>

        <Card className="p-4 text-center border-emerald-300 dark:border-emerald-700/50 bg-emerald-50/20 dark:bg-emerald-950/20">
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Active Grants</span>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{stats.activeProjects}</p>
        </Card>

        <Card className="p-4 text-center">
          <span className="text-xs font-semibold text-slate-500">Completed Projects</span>
          <p className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-1">{stats.completedProjects}</p>
        </Card>

        <Card className="p-4 text-center border-indigo-300 dark:border-indigo-700/50 bg-indigo-50/20 dark:bg-indigo-950/20">
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Total Sanctioned Funding</span>
          <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">₹{stats.totalFundingLakhs} Lakhs</p>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by Title, Agency, or Domain..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <Select
            options={[
              { value: 'ALL', label: 'All Project Statuses' },
              { value: 'ACTIVE', label: 'Active Grants' },
              { value: 'COMPLETED', label: 'Completed' },
              { value: 'PROPOSED', label: 'Proposed / Under Review' },
            ]}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          />

          <Select
            options={[
              { value: 'ALL', label: 'All Funding Agencies' },
              { value: 'DST - SERB', label: 'DST - SERB' },
              { value: 'AICTE - RPS', label: 'AICTE - RPS' },
              { value: 'DRDO', label: 'DRDO' },
              { value: 'ICMR & MeitY', label: 'ICMR & MeitY' },
            ]}
            value={agencyFilter}
            onChange={e => setAgencyFilter(e.target.value)}
          />
        </div>
      </Card>

      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {isLoading ? (
          <div className="col-span-full p-12 text-center text-sm text-slate-400">Loading research grants...</div>
        ) : projects.length === 0 ? (
          <div className="col-span-full p-12 text-center text-sm text-slate-400">No projects found matching your search.</div>
        ) : (
          projects.map((pr: any) => (
            <Card key={pr.id} hoverEffect className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  {getStatusBadge(pr.status)}
                  <span className="text-base font-extrabold text-indigo-600 dark:text-indigo-400">
                    ₹{pr.grantAmount} Lakhs
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-3 leading-snug">
                  {pr.projectTitle}
                </h3>

                <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-900 dark:text-white">Agency:</span>
                    <span>{pr.fundingAgency}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-900 dark:text-white">Principal Investigator:</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">{pr.piFaculty?.name}</span>
                  </div>

                  {pr.coPiNames && (
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 text-[11px] pl-5">Co-PI: {pr.coPiNames}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Domain: {pr.domain}</span>
                    <span className="text-slate-400">•</span>
                    <span>AY {pr.academicYear}</span>
                  </div>
                </div>

                {pr.description && (
                  <p className="mt-3 text-xs text-slate-500 line-clamp-2 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                    {pr.description}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">
                  Started: {new Date(pr.startDate).toLocaleDateString()}
                </span>

                {isAdmin && (
                  <button
                    onClick={() => {
                      if (confirm(`Delete project "${pr.projectTitle}"?`)) {
                        deleteMutation.mutate(pr.id);
                      }
                    }}
                    className="p-1 rounded text-slate-400 hover:text-rose-500"
                    title="Delete project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Add Project Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Sponsored Research Grant"
        subtitle="Log project grant sanctioned by government or industry agencies."
        maxWidth="lg"
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            createProjectMutation.mutate(form);
          }}
          className="space-y-4"
        >
          <Input
            label="Project Title"
            placeholder="e.g. AI-Driven Automated Vulnerability Assessment..."
            required
            value={form.projectTitle}
            onChange={e => setForm({ ...form, projectTitle: e.target.value })}
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Principal Investigator (PI)
            </label>
            <select
              required
              value={form.piFacultyId}
              onChange={e => setForm({ ...form, piFacultyId: e.target.value })}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
            >
              <option value="">-- Select Faculty Lead --</option>
              {facultyList.map((f: any) => (
                <option key={f.id} value={f.id} className="dark:bg-slate-800">
                  {f.name} ({f.designation})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Co-Principal Investigators (Optional)"
            placeholder="Dr. Anand Ramanathan, Dr. Sunita Deshmukh"
            value={form.coPiNames}
            onChange={e => setForm({ ...form, coPiNames: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Funding Agency"
              placeholder="DST / SERB / AICTE / DRDO"
              required
              value={form.fundingAgency}
              onChange={e => setForm({ ...form, fundingAgency: e.target.value })}
            />
            <Input
              label="Grant Sanctioned (₹ in Lakhs)"
              type="number"
              step="0.5"
              required
              value={form.grantAmount}
              onChange={e => setForm({ ...form, grantAmount: Number(e.target.value) })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Research Domain"
              placeholder="e.g. Artificial Intelligence, Cryptography"
              required
              value={form.domain}
              onChange={e => setForm({ ...form, domain: e.target.value })}
            />
            <Select
              label="Project Status"
              options={[
                { value: 'ACTIVE', label: 'Active Grant' },
                { value: 'COMPLETED', label: 'Completed' },
                { value: 'PROPOSED', label: 'Proposed / Under Review' },
              ]}
              value={form.status}
              onChange={e => setForm({ ...form, status: e.target.value as any })}
            />
          </div>

          <Input
            label="Sanction / Start Date"
            type="date"
            required
            value={form.startDate}
            onChange={e => setForm({ ...form, startDate: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createProjectMutation.isPending}>
              Record Grant
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
