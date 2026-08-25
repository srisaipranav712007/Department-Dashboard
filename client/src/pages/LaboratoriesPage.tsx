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
import {
  Cpu,
  Plus,
  Search,
  Monitor,
  Users,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Wrench,
  Sparkles,
} from 'lucide-react';

export const LaboratoriesPage: React.FC = () => {
  const { isFaculty, isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [isUsageModalOpen, setIsUsageModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [selectedLabId, setSelectedLabId] = useState<string>('');

  // Usage Form
  const [usageForm, setUsageForm] = useState({
    labId: '',
    subjectName: 'Machine Learning & Deep Learning Lab',
    studentBatch: 'CSM 3rd Year Sec-A',
    scheduledDate: new Date().toISOString().split('T')[0],
    startTime: '09:30 AM',
    endTime: '12:30 PM',
    actualHoursUsed: 3.0,
    remarks: 'Regular practical laboratory session conducted.',
  });

  // Maintenance Form
  const [maintenanceForm, setMaintenanceForm] = useState({
    labId: '',
    issueTitle: '',
    description: '',
    priority: 'MEDIUM',
  });

  // Fetch Labs
  const { data: labResponse, isLoading } = useQuery({
    queryKey: ['laboratories'],
    queryFn: async () => {
      const res = await api.get('/laboratories');
      return res.data;
    },
  });

  const labs = labResponse?.data || [];
  const stats = labResponse?.stats || {
    totalLabs: 6,
    averageUtilization: 78.5,
    mostUsedLab: 'AI & Data Science Supercomputing Lab',
    leastUsedLab: 'IoT & Embedded Systems Lab',
    activeMaintenanceAlerts: 2,
  };

  // Log Usage Mutation
  const logUsageMutation = useMutation({
    mutationFn: async (data: typeof usageForm) => {
      await api.post('/lab-usage', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['laboratories'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsUsageModalOpen(false);
    },
  });

  // Report Maintenance Mutation
  const reportMaintenanceMutation = useMutation({
    mutationFn: async (data: typeof maintenanceForm) => {
      await api.post('/lab-maintenance', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['laboratories'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      setIsMaintenanceModalOpen(false);
    },
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Laboratory Monitoring & Utilization
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time telemetry for computing labs, hardware infrastructure, scheduling, and preventive maintenance.
          </p>
        </div>

        {isFaculty && (
          <div className="flex items-center gap-2">
            <Button
              onClick={() => {
                if (labs.length > 0) setUsageForm({ ...usageForm, labId: labs[0].id });
                setIsUsageModalOpen(true);
              }}
              leftIcon={<Clock className="w-4 h-4" />}
              variant="primary"
            >
              Log Lab Session
            </Button>
            <Button
              onClick={() => {
                if (labs.length > 0) setMaintenanceForm({ ...maintenanceForm, labId: labs[0].id });
                setIsMaintenanceModalOpen(true);
              }}
              leftIcon={<Wrench className="w-4 h-4" />}
              variant="outline"
            >
              Report Issue
            </Button>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 text-center border-indigo-300 dark:border-indigo-700/50 bg-indigo-50/20 dark:bg-indigo-950/20">
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            Average Utilization
          </span>
          <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
            {stats.averageUtilization}%
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">
            Target: 85.0%
          </span>
        </Card>

        <Card className="p-4 text-center">
          <span className="text-xs font-semibold text-slate-500">Most Utilized Lab</span>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">
            {stats.mostUsedLab}
          </p>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block mt-1">
            Peak Demand
          </span>
        </Card>

        <Card className="p-4 text-center">
          <span className="text-xs font-semibold text-slate-500">Least Utilized Lab</span>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">
            {stats.leastUsedLab}
          </p>
          <span className="text-[10px] text-slate-400 block mt-1">Capacity Available</span>
        </Card>

        <Card className="p-4 text-center border-amber-300 dark:border-amber-700/50 bg-amber-50/20 dark:bg-amber-950/20">
          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
            Maintenance Alerts
          </span>
          <p className="text-3xl font-black text-amber-600 dark:text-amber-400 mt-1">
            {stats.activeMaintenanceAlerts}
          </p>
          <span className="text-[10px] text-slate-400 block mt-1">Open Tickets</span>
        </Card>
      </div>

      {/* Laboratories Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoading ? (
          <div className="col-span-full p-12 text-center text-sm text-slate-400">Loading laboratories...</div>
        ) : (
          labs.map((lab: any) => {
            const util = lab.utilizationPercentage || 75;
            return (
              <Card key={lab.id} hoverEffect className="p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                        {lab.labCode}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug mt-0.5">
                        {lab.labName}
                      </h3>
                    </div>
                    <Badge variant={lab.status === 'OPERATIONAL' ? 'success' : 'warning'} size="sm">
                      {lab.status}
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-500 mt-1">📍 {lab.location}</p>

                  {/* Utilization Progress Bar */}
                  <div className="mt-4 space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        Lab Utilization:
                      </span>
                      <span className="font-black text-indigo-600 dark:text-indigo-400">
                        {util}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          util >= 85 ? 'bg-emerald-500' : util >= 70 ? 'bg-indigo-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${util}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                      <span>Used: {lab.totalUsedHours || 0} hrs</span>
                      <span>Avail: {lab.availableHours || 640} hrs/sem</span>
                    </div>
                  </div>

                  {/* Specs */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Monitor className="w-3.5 h-3.5 text-slate-400" />
                      <span>{lab.totalWorkstations} Workstations</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span>Capacity: {lab.capacity}</span>
                    </div>
                  </div>

                  {lab.responsibleFaculty && (
                    <p className="text-xs text-slate-500 mt-2">
                      In-Charge: <span className="font-semibold text-slate-700 dark:text-slate-300">{lab.responsibleFaculty.name}</span>
                    </p>
                  )}

                  {lab.equipmentList && (
                    <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 bg-slate-100/60 dark:bg-slate-800/40 p-2 rounded-lg">
                      ⚙️ {lab.equipmentList}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setUsageForm({ ...usageForm, labId: lab.id });
                      setIsUsageModalOpen(true);
                    }}
                  >
                    Log Session
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setMaintenanceForm({ ...maintenanceForm, labId: lab.id });
                      setIsMaintenanceModalOpen(true);
                    }}
                  >
                    Ticket
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Log Lab Session Modal */}
      <Modal
        isOpen={isUsageModalOpen}
        onClose={() => setIsUsageModalOpen(false)}
        title="Log Lab Practical Session"
        subtitle="Record batch usage hours for lab utilization telemetry."
        maxWidth="lg"
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            logUsageMutation.mutate(usageForm);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Select Laboratory
            </label>
            <select
              required
              value={usageForm.labId}
              onChange={e => setUsageForm({ ...usageForm, labId: e.target.value })}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
            >
              {labs.map((l: any) => (
                <option key={l.id} value={l.id} className="dark:bg-slate-800">
                  {l.labName} ({l.labCode})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Subject / Practical Course Name"
            placeholder="e.g. AI & Machine Learning Laboratory (CSM302)"
            required
            value={usageForm.subjectName}
            onChange={e => setUsageForm({ ...usageForm, subjectName: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Student Batch / Section"
              placeholder="e.g. CSM 3rd Year Sec-A"
              required
              value={usageForm.studentBatch}
              onChange={e => setUsageForm({ ...usageForm, studentBatch: e.target.value })}
            />
            <Input
              label="Actual Hours Used"
              type="number"
              step="0.5"
              required
              value={usageForm.actualHoursUsed}
              onChange={e => setUsageForm({ ...usageForm, actualHoursUsed: Number(e.target.value) })}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Date"
              type="date"
              required
              value={usageForm.scheduledDate}
              onChange={e => setUsageForm({ ...usageForm, scheduledDate: e.target.value })}
            />
            <Input
              label="Start Time"
              placeholder="09:30 AM"
              value={usageForm.startTime}
              onChange={e => setUsageForm({ ...usageForm, startTime: e.target.value })}
            />
            <Input
              label="End Time"
              placeholder="12:30 PM"
              value={usageForm.endTime}
              onChange={e => setUsageForm({ ...usageForm, endTime: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsUsageModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={logUsageMutation.isPending}>
              Log Session
            </Button>
          </div>
        </form>
      </Modal>

      {/* Report Maintenance Issue Modal */}
      <Modal
        isOpen={isMaintenanceModalOpen}
        onClose={() => setIsMaintenanceModalOpen(false)}
        title="Report Laboratory Issue"
        subtitle="Log equipment malfunction or network maintenance ticket."
        maxWidth="lg"
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            reportMaintenanceMutation.mutate(maintenanceForm);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Select Laboratory
            </label>
            <select
              required
              value={maintenanceForm.labId}
              onChange={e => setMaintenanceForm({ ...maintenanceForm, labId: e.target.value })}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
            >
              {labs.map((l: any) => (
                <option key={l.id} value={l.id} className="dark:bg-slate-800">
                  {l.labName} ({l.labCode})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Issue Summary"
            placeholder="e.g. Workstation 14 GPU Driver crash / Network drop"
            required
            value={maintenanceForm.issueTitle}
            onChange={e => setMaintenanceForm({ ...maintenanceForm, issueTitle: e.target.value })}
          />

          <Select
            label="Priority Level"
            options={[
              { value: 'LOW', label: 'Low (Minor cosmetic / routine)' },
              { value: 'MEDIUM', label: 'Medium (Single workstation)' },
              { value: 'HIGH', label: 'High (Affecting class practicals)' },
              { value: 'CRITICAL', label: 'Critical (Lab-wide outage)' },
            ]}
            value={maintenanceForm.priority}
            onChange={e => setMaintenanceForm({ ...maintenanceForm, priority: e.target.value })}
          />

          <Input
            label="Detailed Description"
            placeholder="Provide symptoms, error messages, or affected station numbers..."
            value={maintenanceForm.description}
            onChange={e => setMaintenanceForm({ ...maintenanceForm, description: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsMaintenanceModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" isLoading={reportMaintenanceMutation.isPending}>
              Submit Maintenance Ticket
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
