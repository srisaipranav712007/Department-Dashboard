import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import {
  History,
  Search,
  User,
  Shield,
  Clock,
  Terminal,
  Activity,
} from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [actionFilter, setActionFilter] = useState('ALL');

  const { data: auditResponse, isLoading } = useQuery({
    queryKey: ['auditLogs', search, moduleFilter, actionFilter],
    queryFn: async () => {
      const res = await api.get(
        `/audit-logs?search=${encodeURIComponent(search)}&module=${moduleFilter}&action=${actionFilter}`
      );
      return res.data;
    },
  });

  const logs = auditResponse?.data || [];

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'CREATE':
        return <Badge variant="success">CREATE</Badge>;
      case 'UPDATE':
        return <Badge variant="info">UPDATE</Badge>;
      case 'DELETE':
        return <Badge variant="danger">DELETE</Badge>;
      case 'LOGIN':
        return <Badge variant="purple">LOGIN</Badge>;
      case 'UPLOAD':
        return <Badge variant="warning">UPLOAD</Badge>;
      default:
        return <Badge variant="neutral">{action}</Badge>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          System Security & Activity Audit Trail
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Immutable audit records of user logins, record mutations, document uploads, and accreditation modifications.
        </p>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search user, action details, or module..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <Select
            options={[
              { value: 'ALL', label: 'All Modules' },
              { value: 'AUTH', label: 'Authentication' },
              { value: 'FACULTY', label: 'Faculty Profiles' },
              { value: 'STUDENTS', label: 'Students Roster' },
              { value: 'ACHIEVEMENTS', label: 'Achievements' },
              { value: 'PUBLICATIONS', label: 'Publications' },
              { value: 'RESEARCH', label: 'Research Grants' },
              { value: 'PLACEMENTS', label: 'Placements' },
              { value: 'LABS', label: 'Laboratories' },
              { value: 'ACCREDITATION', label: 'Accreditation' },
              { value: 'KPIS', label: 'KPIs Scorecard' },
            ]}
            value={moduleFilter}
            onChange={e => setModuleFilter(e.target.value)}
          />

          <Select
            options={[
              { value: 'ALL', label: 'All Action Types' },
              { value: 'LOGIN', label: 'User Login' },
              { value: 'CREATE', label: 'Record Created' },
              { value: 'UPDATE', label: 'Record Updated' },
              { value: 'DELETE', label: 'Record Deleted' },
              { value: 'UPLOAD', label: 'File Uploaded' },
            ]}
            value={actionFilter}
            onChange={e => setActionFilter(e.target.value)}
          />
        </div>
      </Card>

      {/* Audit Log Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">User & Role</th>
                <th className="px-4 py-3.5">Action</th>
                <th className="px-4 py-3.5">Module</th>
                <th className="px-4 py-3.5">Activity Details</th>
                <th className="px-4 py-3.5">IP Address</th>
                <th className="px-4 py-3.5 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 font-mono">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400 font-sans">Loading audit trail...</td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400 font-sans">No audit events found.</td>
                </tr>
              ) : (
                logs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5 font-sans">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {log.userName}
                      </p>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {log.role}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      {getActionBadge(log.action)}
                    </td>

                    <td className="px-4 py-3.5 font-bold text-indigo-600 dark:text-indigo-400">
                      {log.module}
                    </td>

                    <td className="px-4 py-3.5 font-sans text-slate-700 dark:text-slate-300 max-w-md">
                      {log.details}
                    </td>

                    <td className="px-4 py-3.5 text-slate-400">
                      {log.ipAddress || '127.0.0.1'}
                    </td>

                    <td className="px-4 py-3.5 text-right text-slate-500 font-sans">
                      {new Date(log.timestamp).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
