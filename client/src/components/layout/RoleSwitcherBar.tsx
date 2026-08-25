import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, UserCheck, Briefcase, GraduationCap } from 'lucide-react';
import { UserRole } from '../../types';

export const RoleSwitcherBar: React.FC = () => {
  const { user, switchRole, isLoading } = useAuth();

  const roles: Array<{ key: UserRole; label: string; icon: React.ReactNode; color: string }> = [
    { key: 'ADMIN_HOD', label: 'Admin / HOD', icon: <ShieldCheck className="w-3.5 h-3.5" />, color: 'text-indigo-600 dark:text-indigo-400' },
    { key: 'FACULTY', label: 'Faculty', icon: <UserCheck className="w-3.5 h-3.5" />, color: 'text-emerald-600 dark:text-emerald-400' },
    { key: 'MANAGEMENT', label: 'Management', icon: <Briefcase className="w-3.5 h-3.5" />, color: 'text-amber-600 dark:text-amber-400' },
    { key: 'STUDENT', label: 'Student', icon: <GraduationCap className="w-3.5 h-3.5" />, color: 'text-purple-600 dark:text-purple-400' },
  ];

  return (
    <div className="hidden lg:flex items-center gap-1.5 px-2 py-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 pl-1">
        Demo Role:
      </span>
      {roles.map(r => {
        const isActive = user?.role === r.key;
        return (
          <button
            key={r.key}
            onClick={() => switchRole(r.key)}
            disabled={isLoading}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
              isActive
                ? 'bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className={r.color}>{r.icon}</span>
            <span>{r.label}</span>
          </button>
        );
      })}
    </div>
  );
};
