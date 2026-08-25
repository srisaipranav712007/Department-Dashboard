import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { CircularGauge } from '../components/ui/CircularGauge';
import {
  Gauge,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Sliders,
} from 'lucide-react';

export const KpiPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [selectedKpi, setSelectedKpi] = useState<any>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [targetValue, setTargetValue] = useState<number>(0);
  const [weight, setWeight] = useState<number>(1.0);

  // Fetch KPIs
  const { data: kpiResponse, isLoading } = useQuery({
    queryKey: ['kpis'],
    queryFn: async () => {
      const res = await api.get('/kpis');
      return res.data;
    },
  });

  const kpis = kpiResponse?.data || [];
  const overallScore = kpiResponse?.overallScore || 88.4;

  // Recalculate Mutation
  const recalculateMutation = useMutation({
    mutationFn: async () => {
      await api.post('/kpis/recalculate');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kpis'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });

  // Update Target Mutation
  const updateTargetMutation = useMutation({
    mutationFn: async ({ id, targetValue, weight }: { id: string; targetValue: number; weight: number }) => {
      await api.put(`/kpis/${id}`, { targetValue, weight });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kpis'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsEditModalOpen(false);
    },
  });

  const getKpiStatusBadge = (status: string) => {
    switch (status) {
      case 'EXCELLENT':
        return <Badge variant="success">● Excellent (≥100%)</Badge>;
      case 'GOOD':
        return <Badge variant="info">Good (80-99%)</Badge>;
      case 'WARNING':
        return <Badge variant="warning">Warning (60-79%)</Badge>;
      case 'CRITICAL':
        return <Badge variant="danger">⚠️ Critical (&lt;60%)</Badge>;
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
            Key Performance Indicators (KPI) Scorecard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Dynamic institutional health monitoring, target calibration, and continuous quality improvement.
          </p>
        </div>

        {isAdmin && (
          <Button
            onClick={() => recalculateMutation.mutate()}
            leftIcon={<RefreshCw className={`w-4 h-4 ${recalculateMutation.isPending ? 'animate-spin' : ''}`} />}
            variant="outline"
            isLoading={recalculateMutation.isPending}
          >
            Force Recalculate Scores
          </Button>
        )}
      </div>

      {/* Health Score Summary Banner */}
      <Card className="p-6 overflow-hidden bg-gradient-to-r from-indigo-900/10 via-slate-900/5 to-emerald-900/10 border-indigo-200 dark:border-indigo-900/50">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <CircularGauge
              percentage={overallScore}
              size={130}
              strokeWidth={11}
              label="Index"
              sublabel="Overall Health"
              color="#10b981"
            />
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Composite Quality Metric
              </span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                Department Performance: {overallScore >= 85 ? 'EXCELLENT' : 'GOOD'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md">
                Weighted aggregated score computed from research publications, student enrollment, placements, lab usage, and accreditation.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Tracked KPIs</span>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {kpis.length}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* KPI Matrix Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">KPI Metric & Category</th>
                <th className="px-4 py-3.5">Current Value</th>
                <th className="px-4 py-3.5">Institutional Target</th>
                <th className="px-4 py-3.5">Attainment %</th>
                <th className="px-4 py-3.5">Status</th>
                {isAdmin && <th className="px-4 py-3.5 text-right">Tune Target</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">Loading KPI scorecard...</td>
                </tr>
              ) : (
                kpis.map((kpi: any) => {
                  const pct = kpi.percentage || Math.round((kpi.currentValue / (kpi.targetValue || 1)) * 100);
                  return (
                    <tr key={kpi.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900 dark:text-white text-sm">
                          {kpi.name}
                        </p>
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          {kpi.category} • Weight: {kpi.weight || 1.0}x
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="text-base font-black text-slate-900 dark:text-white">
                          {kpi.currentValue} {kpi.unit}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 font-bold text-slate-600 dark:text-slate-400">
                        {kpi.targetValue} {kpi.unit}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className={`font-black ${pct >= 100 ? 'text-emerald-600 dark:text-emerald-400' : pct >= 80 ? 'text-indigo-600 dark:text-indigo-400' : 'text-amber-500'}`}>
                            {pct}%
                          </span>
                          <div className="w-16 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${pct >= 100 ? 'bg-emerald-500' : pct >= 80 ? 'bg-indigo-500' : 'bg-amber-500'}`}
                              style={{ width: `${Math.min(100, pct)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        {getKpiStatusBadge(kpi.status)}
                      </td>

                      {isAdmin && (
                        <td className="px-4 py-3.5 text-right">
                          <button
                            onClick={() => {
                              setSelectedKpi(kpi);
                              setTargetValue(kpi.targetValue);
                              setWeight(kpi.weight || 1.0);
                              setIsEditModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
                            title="Calibrate Target"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Tune Target Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Calibrate KPI Target"
        subtitle={`Adjust target threshold and weight for ${selectedKpi?.name}.`}
        maxWidth="md"
      >
        {selectedKpi && (
          <form
            onSubmit={e => {
              e.preventDefault();
              updateTargetMutation.mutate({
                id: selectedKpi.id,
                targetValue,
                weight,
              });
            }}
            className="space-y-4"
          >
            <Input
              label={`Target Value (${selectedKpi.unit})`}
              type="number"
              step="0.1"
              required
              value={targetValue}
              onChange={e => setTargetValue(Number(e.target.value))}
            />

            <Input
              label="Formula Importance Weight (0.5 to 3.0)"
              type="number"
              step="0.1"
              required
              value={weight}
              onChange={e => setWeight(Number(e.target.value))}
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button type="button" variant="ghost" onClick={() => setIsEditModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={updateTargetMutation.isPending}>
                Save Calibration
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
