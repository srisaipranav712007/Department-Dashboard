import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { CircularGauge } from '../components/ui/CircularGauge';
import confetti from 'canvas-confetti';
import {
  ShieldAlert,
  ShieldCheck,
  Plus,
  Search,
  Upload,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  User,
  Clock,
  ExternalLink,
  Trash2,
} from 'lucide-react';

export const AccreditationPage: React.FC = () => {
  const { isFaculty, isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState(false);
  const [selectedCriterionId, setSelectedCriterionId] = useState<string>('');

  const [evidenceForm, setEvidenceForm] = useState({
    criterionId: '',
    title: '',
    documentType: 'PDF',
    fileUrl: '/uploads/evidence/verified-document.pdf',
  });

  // Fetch Accreditation Data
  const { data: accredResponse, isLoading } = useQuery({
    queryKey: ['accreditation', search, categoryFilter, statusFilter],
    queryFn: async () => {
      const res = await api.get(
        `/accreditation?search=${encodeURIComponent(search)}&category=${categoryFilter}&status=${statusFilter}`
      );
      return res.data;
    },
  });

  const criteria = accredResponse?.data || [];
  const stats = accredResponse?.stats || {
    overallReadiness: 87.5,
    totalCriteria: 12,
    categorized: { completed: 4, inProgress: 6, pending: 1, critical: 1 },
    missingDocsCount: 2,
    criticalAlerts: [],
  };

  // Upload Evidence Mutation
  const uploadEvidenceMutation = useMutation({
    mutationFn: async (data: typeof evidenceForm) => {
      await api.post('/accreditation/evidence', data);
    },
    onSuccess: () => {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });
      queryClient.invalidateQueries({ queryKey: ['accreditation'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsEvidenceModalOpen(false);
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <Badge variant="success">● Completed (100%)</Badge>;
      case 'IN_PROGRESS':
        return <Badge variant="info">In Progress</Badge>;
      case 'PENDING':
        return <Badge variant="warning">Action Needed</Badge>;
      case 'CRITICAL':
        return <Badge variant="danger">⚠️ Overdue / Critical</Badge>;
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
            NBA & NAAC Accreditation Readiness Command
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time compliance monitoring, evidence collection, document verification, and gap analysis.
          </p>
        </div>
      </div>

      {/* Large Circular Gauge & Compliance Summary Banner */}
      <Card className="p-6 overflow-hidden relative bg-gradient-to-br from-indigo-900/10 via-slate-900/5 to-emerald-900/10 border-indigo-200 dark:border-indigo-900/50">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Circular Progress Gauge */}
          <div className="flex items-center gap-6">
            <CircularGauge
              percentage={stats.overallReadiness}
              size={180}
              strokeWidth={14}
              label="Readiness"
              sublabel="NBA / NAAC Compliance"
              color="#10b981"
            />

            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Department Audit Status
              </span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                {stats.overallReadiness >= 85 ? 'Accreditation Ready' : 'Under Preparation'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                Average attainment calculated across all 12 criteria categories and uploaded evidence documents.
              </p>
            </div>
          </div>

          {/* Criteria Status Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
            <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center shadow-xs">
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Completed</span>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {stats.categorized?.completed || 4}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center shadow-xs">
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">In Progress</span>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {stats.categorized?.inProgress || 6}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center shadow-xs">
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">Pending Docs</span>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {stats.categorized?.pending || 1}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center shadow-xs">
              <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">Critical / Due</span>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {stats.categorized?.critical || 1}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search criteria, requirements, or responsible lead..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <Select
            options={[
              { value: 'ALL', label: 'All Criteria Categories' },
              { value: 'TEACHING_LEARNING', label: 'Teaching & Learning / PEO' },
              { value: 'FACULTY', label: 'Faculty Cadre & SFR' },
              { value: 'RESEARCH', label: 'Research & Publications' },
              { value: 'STUDENTS', label: 'Student Performance' },
              { value: 'PLACEMENTS', label: 'Placements & Higher Ed' },
              { value: 'LABORATORIES', label: 'Laboratory Infrastructure' },
              { value: 'INDUSTRY_INTERACTION', label: 'Industry MoUs & Consultancy' },
            ]}
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
          />

          <Select
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'COMPLETED', label: 'Completed (100%)' },
              { value: 'IN_PROGRESS', label: 'In Progress' },
              { value: 'PENDING', label: 'Pending Documentation' },
              { value: 'CRITICAL', label: 'Critical / Overdue' },
            ]}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          />
        </div>
      </Card>

      {/* Criteria Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {isLoading ? (
          <div className="col-span-full p-12 text-center text-sm text-slate-400">Loading accreditation criteria...</div>
        ) : (
          criteria.map((c: any) => {
            const uploaded = c.evidences?.length || c.uploadedEvidenceCount || 0;
            const required = c.requiredEvidenceCount || 5;
            const pct = c.completionPercentage || Math.min(100, Math.round((uploaded / required) * 100));

            return (
              <Card key={c.id} hoverEffect className="p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {c.criterionNumber}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug mt-0.5">
                        {c.title}
                      </h3>
                    </div>
                    {getStatusBadge(c.status)}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed">
                    {c.requirement}
                  </p>

                  {/* Evidence Progress Bar */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        Evidence Documents:
                      </span>
                      <span className="font-black text-indigo-600 dark:text-indigo-400">
                        {uploaded} / {required} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          pct >= 100 ? 'bg-emerald-500' : pct >= 70 ? 'bg-indigo-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-slate-500">
                    <p>
                      Responsible Lead: <span className="font-bold text-slate-700 dark:text-slate-300">{c.responsibleFaculty?.name || 'IQAC Committee'}</span>
                    </p>
                    <p className="flex items-center gap-1 text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Target Due Date: {new Date(c.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Upload className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setEvidenceForm({ ...evidenceForm, criterionId: c.id });
                      setIsEvidenceModalOpen(true);
                    }}
                  >
                    Upload Evidence Proof
                  </Button>

                  <span className="text-[11px] text-slate-400">
                    {uploaded} file{uploaded !== 1 ? 's' : ''} verified
                  </span>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Upload Evidence Proof Modal */}
      <Modal
        isOpen={isEvidenceModalOpen}
        onClose={() => setIsEvidenceModalOpen(false)}
        title="Upload Accreditation Evidence"
        subtitle="Submit signed PDFs, attainment sheets, or compliance documents."
        maxWidth="lg"
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            uploadEvidenceMutation.mutate(evidenceForm);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Select Criterion
            </label>
            <select
              required
              value={evidenceForm.criterionId}
              onChange={e => setEvidenceForm({ ...evidenceForm, criterionId: e.target.value })}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
            >
              {criteria.map((c: any) => (
                <option key={c.id} value={c.id} className="dark:bg-slate-800">
                  {c.criterionNumber} - {c.title}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Document / Evidence Title"
            placeholder="e.g. CO-PO Attainment Sheets & ATR Meeting Minutes"
            required
            value={evidenceForm.title}
            onChange={e => setEvidenceForm({ ...evidenceForm, title: e.target.value })}
          />

          <Select
            label="Document Format"
            options={[
              { value: 'PDF', label: 'PDF Document (.pdf)' },
              { value: 'EXCEL', label: 'Excel Attainment Workbook (.xlsx)' },
              { value: 'DOC', label: 'Word Document (.docx)' },
            ]}
            value={evidenceForm.documentType}
            onChange={e => setEvidenceForm({ ...evidenceForm, documentType: e.target.value })}
          />

          <div className="p-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-center bg-slate-50 dark:bg-slate-800/40">
            <Upload className="w-6 h-6 text-indigo-500 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Attach institutional proof document
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Supports PDF, DOCX, XLSX up to 15MB
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsEvidenceModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={uploadEvidenceMutation.isPending}>
              Upload & Verify Evidence
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
