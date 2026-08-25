import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { useFilter } from '../context/FilterContext';
import {
  Users,
  GraduationCap,
  Award,
  BookOpen,
  FlaskConical,
  Briefcase,
  Cpu,
  Calendar,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Clock,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { CircularGauge } from '../components/ui/CircularGauge';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { useNavigate } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const { academicYear } = useFilter();
  const navigate = useNavigate();

  // Fetch Live Stats
  const { data: statsData, isLoading: isStatsLoading } = useQuery({
    queryKey: ['dashboardStats', academicYear],
    queryFn: async () => {
      const res = await api.get(`/dashboard/stats?academicYear=${academicYear}`);
      return res.data.data;
    },
  });

  // Fetch Detailed Analytics
  const { data: analyticsData, isLoading: isAnalyticsLoading } = useQuery({
    queryKey: ['dashboardAnalytics', academicYear],
    queryFn: async () => {
      const res = await api.get(`/dashboard/analytics?academicYear=${academicYear}`);
      return res.data.analytics;
    },
  });

  const stats = statsData;
  const analytics = analyticsData;
  const overallKpiScore = stats?.overallKpiScore ?? 88.4;

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

  const kpiCards = [
    {
      id: 'students',
      title: 'Total Students',
      value: stats?.totalStudents || 110,
      target: 120,
      unit: 'Enrolled',
      icon: GraduationCap,
      color: 'from-blue-600 to-indigo-600',
      textColor: 'text-indigo-600 dark:text-indigo-400',
      change: '+8.3%',
      isPositive: true,
      link: '/students',
    },
    {
      id: 'faculty',
      title: 'Faculty Strength',
      value: stats?.totalFaculty || 20,
      target: 20,
      unit: `Ratio: ${stats?.facultyStudentRatio || '1:6'}`,
      icon: Users,
      color: 'from-emerald-600 to-teal-600',
      textColor: 'text-emerald-600 dark:text-emerald-400',
      change: '+100% Target',
      isPositive: true,
      link: '/faculty',
    },
    {
      id: 'achievements',
      title: 'Student Achievements',
      value: stats?.studentAchievements || 32,
      target: 35,
      unit: 'Laurels',
      icon: Award,
      color: 'from-amber-500 to-orange-500',
      textColor: 'text-amber-600 dark:text-amber-400',
      change: '+24% YoY',
      isPositive: true,
      link: '/achievements',
    },
    {
      id: 'publications',
      title: 'Research Publications',
      value: stats?.publicationsCount || 26,
      target: 30,
      unit: `${stats?.scopusIndexedCount || 22} Scopus/WoS`,
      icon: BookOpen,
      color: 'from-purple-600 to-violet-600',
      textColor: 'text-purple-600 dark:text-purple-400',
      change: '+18.2%',
      isPositive: true,
      link: '/publications',
    },
    {
      id: 'research',
      title: 'Active Research Grants',
      value: stats?.activeResearchProjects || 10,
      target: 12,
      unit: `₹${stats?.totalResearchFundingLakhs || 442}L Funded`,
      icon: FlaskConical,
      color: 'from-cyan-600 to-blue-600',
      textColor: 'text-cyan-600 dark:text-cyan-400',
      change: '+15.4%',
      isPositive: true,
      link: '/research',
    },
    {
      id: 'placements',
      title: 'Placement Percentage',
      value: `${stats?.placementPercentage || 85.7}%`,
      target: '90%',
      unit: `Avg: ${stats?.averagePackageLpa || 14.2} LPA`,
      icon: Briefcase,
      color: 'from-emerald-500 to-green-600',
      textColor: 'text-emerald-600 dark:text-emerald-400',
      change: `Highest: ${stats?.highestPackageLpa || 44.5} LPA`,
      isPositive: true,
      link: '/placements',
    },
    {
      id: 'labs',
      title: 'Laboratory Utilization',
      value: `${stats?.labUtilizationPercentage || 79.4}%`,
      target: '85%',
      unit: '6 Operational Labs',
      icon: Cpu,
      color: 'from-rose-500 to-pink-600',
      textColor: 'text-rose-600 dark:text-rose-400',
      change: '+4.2% Efficiency',
      isPositive: true,
      link: '/laboratories',
    },
    {
      id: 'events',
      title: 'Events Conducted',
      value: stats?.eventsConducted || 12,
      target: 15,
      unit: 'Workshops/Hackathons',
      icon: Calendar,
      color: 'from-indigo-500 to-blue-600',
      textColor: 'text-indigo-600 dark:text-indigo-400',
      change: '+3 Upcoming',
      isPositive: true,
      link: '/events',
    },
    {
      id: 'accreditation',
      title: 'Accreditation Readiness',
      value: `${stats?.accreditationReadiness || 87.5}%`,
      target: '90%',
      unit: 'NBA / NAAC Ready',
      icon: ShieldCheck,
      color: 'from-teal-500 to-emerald-600',
      textColor: 'text-teal-600 dark:text-teal-400',
      change: '12 Criteria Active',
      isPositive: true,
      link: '/accreditation',
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner: Department Title & Live Data Indicator */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-6 sm:p-8 shadow-xl border border-indigo-700/50">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 -mb-10 h-48 w-48 rounded-full bg-purple-500/20 blur-2xl" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/30 border border-indigo-400/30 text-indigo-200">
                Department Command Center
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/30 border border-emerald-400/30 text-emerald-200 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Academic Feed (AY {academicYear})
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              CSM MANAGEMENT — Real-Time Performance Dashboard
            </h1>
            <p className="text-sm text-indigo-200/90 mt-2 max-w-2xl">
              Centralized institutional telemetry for Computer Science & Mathematics. Tracking teaching-learning, student laurels, research impact, laboratory efficacy, and accreditation readiness in real time.
            </p>
          </div>

          {/* Department Overall Health Score Gauge (0-100) */}
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 self-start md:self-auto shrink-0">
            <CircularGauge
              percentage={overallKpiScore}
              size={120}
              strokeWidth={10}
              label="Health"
              sublabel="Score / 100"
              color="#10b981"
            />
            <div className="flex flex-col pr-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                Overall KPI Rating
              </span>
              <span className="text-xl font-black text-white">
                {overallKpiScore >= 85 ? 'EXCELLENT' : overallKpiScore >= 70 ? 'GOOD' : 'WARNING'}
              </span>
              <span className="text-[11px] text-emerald-300 flex items-center gap-1 mt-1 font-medium">
                <TrendingUp className="w-3.5 h-3.5" />
                +4.6% vs Last AY
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 9 Core Departmental KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpiCards.map(card => {
          const Icon = card.icon;
          return (
            <Card
              key={card.id}
              hoverEffect
              onClick={() => navigate(card.link)}
              className="p-5 cursor-pointer relative overflow-hidden group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {card.title}
                  </p>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                    {card.value}
                  </h3>
                </div>
                <div className={`p-3 rounded-2xl bg-gradient-to-tr ${card.color} text-white shadow-md shadow-indigo-500/10 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  {card.unit}
                </span>
                <span className={`font-bold flex items-center gap-1 ${card.isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                  {card.isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                  {card.change}
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Analytics Charts Row 1: Student Demographics & Faculty Research Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Student Enrollment & Academic Standing */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Student Enrollment & Academic Performance
              </h3>
              <p className="text-xs text-slate-500">Year-wise headcount, average CGPA & attendance rate</p>
            </div>
            <Badge variant="purple">4 Years</Badge>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.students?.yearWise || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                  }}
                />
                <Legend />
                <Bar dataKey="count" name="Enrolled Students" fill="#6366f1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="avgCgpa" name="Avg CGPA (x10)" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Placement Packages & Top Recruiters */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Placement CTC Distribution & Recruiters
              </h3>
              <p className="text-xs text-slate-500">Tier distribution across salary packages (LPA)</p>
            </div>
            <Badge variant="success">85.7% Placed</Badge>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.placements?.topCompanies || []} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="company" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                  }}
                />
                <Legend />
                <Bar dataKey="highestPackage" name="Highest CTC (LPA)" fill="#10b981" radius={[0, 6, 6, 0]} />
                <Bar dataKey="studentsPlaced" name="Students Placed" fill="#6366f1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Analytics Charts Row 2: Research Funding Agency & Publication Indexing */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Research Funding by Agency */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Research Funding Breakdown
              </h3>
              <p className="text-xs text-slate-500">Sponsored grants (DST, SERB, AICTE, DRDO)</p>
            </div>
          </div>

          <div className="h-60 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.research?.fundingByAgency || []}
                  dataKey="_sum.grantAmount"
                  nameKey="fundingAgency"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                >
                  {(analytics?.research?.fundingByAgency || []).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => [`₹${val} Lakhs`, 'Grant Amount']}
                  contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', color: '#fff', border: 'none' }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Laboratory Utilization Gauges */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Laboratory Usage Rates
              </h3>
              <p className="text-xs text-slate-500">Actual usage vs available capacity</p>
            </div>
            <Badge variant="info">6 Labs</Badge>
          </div>

          <div className="space-y-3.5 max-h-60 overflow-y-auto pr-1">
            {(analytics?.laboratories?.labs || []).slice(0, 5).map((lab: any) => (
              <div key={lab.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-800 dark:text-slate-200 truncate">{lab.labName}</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                    {lab.utilizationPct}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      lab.utilizationPct >= 80 ? 'bg-emerald-500' : lab.utilizationPct >= 65 ? 'bg-indigo-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${lab.utilizationPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Live Department Feed */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Live Activity Feed
              </h3>
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Real-Time</span>
          </div>

          <div className="space-y-3 max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 pr-1">
            {/* Recent achievements */}
            {(analytics?.recentFeed?.achievements || []).map((ach: any) => (
              <div key={ach.id} className="pt-2 text-xs">
                <p className="font-bold text-slate-900 dark:text-slate-100">
                  🏆 {ach.title}
                </p>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Secured by <span className="text-indigo-600 dark:text-indigo-400 font-medium">{ach.student?.name}</span> ({ach.position})
                </p>
              </div>
            ))}

            {/* Recent publications */}
            {(analytics?.recentFeed?.publications || []).map((pub: any) => (
              <div key={pub.id} className="pt-2 text-xs">
                <p className="font-bold text-slate-900 dark:text-slate-100">
                  📄 {pub.paperTitle.substring(0, 50)}...
                </p>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Published in {pub.journalOrConference} ({pub.indexing})
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
