import React, { useState } from 'react';
import { useFilter } from '../context/FilterContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import {
  FileText,
  Download,
  FileSpreadsheet,
  FileCode,
  Calendar,
  CheckCircle2,
  Sparkles,
  Users,
  Award,
  BookOpen,
  FlaskConical,
  Briefcase,
  Cpu,
  ShieldCheck,
  Gauge,
} from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { academicYear, setAcademicYear, availableYears } = useFilter();
  const [selectedModule, setSelectedModule] = useState('faculty');

  const reportModules = [
    { id: 'faculty', title: 'Faculty Directory & Activity Report', desc: 'Faculty profiles, designations, FDPs attended/conducted, and workload.', icon: Users, color: 'text-indigo-600' },
    { id: 'students', title: 'Student Academic Standing & Roster', desc: 'Cohort rosters, CGPAs, attendance percentages, and internship status.', icon: Users, color: 'text-emerald-600' },
    { id: 'achievements', title: 'Student Achievements & Laurels Report', desc: 'Hackathon wins, coding contest medals, sports and innovation prizes.', icon: Award, color: 'text-amber-600' },
    { id: 'publications', title: 'Research Publications & Citations Index', desc: 'Scopus/WoS indexed journal articles, conference papers, and citation counts.', icon: BookOpen, color: 'text-purple-600' },
    { id: 'research', title: 'Sponsored Research Grants & Projects', desc: 'DST, SERB, AICTE funded projects, grant amounts, and milestone statuses.', icon: FlaskConical, color: 'text-cyan-600' },
    { id: 'placements', title: 'Campus Placement & Salary Package Audit', desc: 'Offer letters, CTC packages (LPA), recruiting companies, and placement rate.', icon: Briefcase, color: 'text-emerald-600' },
    { id: 'accreditation', title: 'NBA & NAAC Accreditation Compliance Audit', desc: '12 criteria checklists, required vs uploaded evidence proofs, and gap analysis.', icon: ShieldCheck, color: 'text-teal-600' },
    { id: 'kpis', title: 'Department KPI Master Performance Scorecard', desc: 'All 10+ core KPIs, target vs current attainment percentages, and ratings.', icon: Gauge, color: 'text-indigo-600' },
  ];

  const handleExport = (format: 'pdf' | 'excel' | 'csv', modId?: string) => {
    const targetMod = modId || selectedModule;
    const url = `/api/reports/export?module=${targetMod}&format=${format}&academicYear=${academicYear}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Institutional Report Generator & Exports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Generate formal multi-module reports formatted for institutional governance, NBA, NAAC, and NIRF audits.
          </p>
        </div>

        {/* Year Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Academic Year:</span>
          <Select
            options={availableYears.map(yr => ({ value: yr, label: `AY ${yr}` }))}
            value={academicYear}
            onChange={e => setAcademicYear(e.target.value)}
          />
        </div>
      </div>

      {/* Quick Master Export Banner */}
      <Card className="p-6 overflow-hidden bg-gradient-to-r from-indigo-900 to-slate-900 text-white border-indigo-700/50 shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1 max-w-xl">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 uppercase tracking-wider">
              Comprehensive Master Dossier
            </span>
            <h3 className="text-xl font-bold text-white mt-1">
              CSM Department Master Performance Dossier (AY {academicYear})
            </h3>
            <p className="text-xs text-indigo-200/80 leading-relaxed">
              Consolidates all 10 departmental domains into an executive report with accreditation metrics and KPI scorecard.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="primary"
              leftIcon={<FileSpreadsheet className="w-4 h-4" />}
              onClick={() => handleExport('excel', 'kpis')}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Export Excel (.xlsx)
            </Button>

            <Button
              variant="primary"
              leftIcon={<FileText className="w-4 h-4" />}
              onClick={() => handleExport('pdf', 'kpis')}
            >
              Download PDF Report
            </Button>

            <Button
              variant="outline"
              leftIcon={<FileCode className="w-4 h-4" />}
              onClick={() => handleExport('csv', 'kpis')}
              className="text-white border-white/30 hover:bg-white/10"
            >
              CSV
            </Button>
          </div>
        </div>
      </Card>

      {/* Module Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reportModules.map(mod => {
          const Icon = mod.icon;
          return (
            <Card key={mod.id} hoverEffect className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start gap-3.5">
                  <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                    <Icon className={`w-5 h-5 ${mod.color}`} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {mod.desc}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-400">
                  AY {academicYear} Format Ready
                </span>

                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />}
                    onClick={() => handleExport('excel', mod.id)}
                  >
                    Excel
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<FileText className="w-3.5 h-3.5 text-indigo-600" />}
                    onClick={() => handleExport('pdf', mod.id)}
                  >
                    PDF
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<Download className="w-3.5 h-3.5" />}
                    onClick={() => handleExport('csv', mod.id)}
                  >
                    CSV
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
