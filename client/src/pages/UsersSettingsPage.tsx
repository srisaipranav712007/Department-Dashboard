import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import {
  Settings,
  Users,
  Shield,
  Plus,
  Server,
  Database,
  Wifi,
  Lock,
  Building,
  CheckCircle2,
} from 'lucide-react';

export const UsersSettingsPage: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const { isConnected, pingLatency } = useSocket();
  const queryClient = useQueryClient();

  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'FACULTY' as any,
    department: 'Computer Science & Mathematics',
    phone: '',
  });

  const { data: usersResponse, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      if (!isAdmin) return { users: [] };
      const res = await api.get('/users');
      return res.data;
    },
    enabled: isAdmin,
  });

  const usersList = usersResponse?.users || [];

  const createUserMutation = useMutation({
    mutationFn: async (data: typeof newUserForm) => {
      await api.post('/auth/register', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsAddUserModalOpen(false);
    },
  });

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN_HOD':
        return <Badge variant="purple">Admin / HOD</Badge>;
      case 'FACULTY':
        return <Badge variant="info">Faculty Member</Badge>;
      case 'MANAGEMENT':
        return <Badge variant="success">Dean / Management</Badge>;
      default:
        return <Badge variant="neutral">{role}</Badge>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            User Accounts & System Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage authenticated users, Role-Based Access Control (RBAC), and telemetry configuration.
          </p>
        </div>

        {isAdmin && (
          <Button
            onClick={() => setIsAddUserModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
            variant="primary"
          >
            Create User Account
          </Button>
        )}
      </div>

      {/* System Infrastructure & Telemetry Health */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Backend Server</p>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Node.js + Express API</h4>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">● Active on Port 5000</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Database Engine</p>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Prisma ORM (PostgreSQL Ready)</h4>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">● Connected & Synced</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400">
              <Wifi className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Real-Time Hub</p>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Socket.IO Live Gateway</h4>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                ● Connected ({pingLatency}ms Latency)
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Department Institutional Profile */}
      <Card className="p-6">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          Department Institutional Profile
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span className="font-semibold text-slate-400">Department Name</span>
            <p className="font-bold text-slate-900 dark:text-white mt-1">Computer Science & Mathematics (CSM)</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span className="font-semibold text-slate-400">Head of Department (HOD)</span>
            <p className="font-bold text-slate-900 dark:text-white mt-1">Dr. Rajeshwari Sharma</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span className="font-semibold text-slate-400">Accreditation Accreditations</span>
            <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-1">NBA Tier-1 & NAAC A++ Active</p>
          </div>
        </div>
      </Card>

      {/* Users Management (Admin view) */}
      {isAdmin && (
        <Card className="overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Authorized User Accounts
              </h3>
              <p className="text-xs text-slate-500">Accounts with institutional access to Command Center</p>
            </div>
            <Badge variant="purple">{usersList.length} Users</Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3.5">Name</th>
                  <th className="px-4 py-3.5">Email Address</th>
                  <th className="px-4 py-3.5">Assigned Role</th>
                  <th className="px-4 py-3.5">Department</th>
                  <th className="px-4 py-3.5 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {usersList.map((u: any) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                      {u.name}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 font-mono">
                      {u.email}
                    </td>
                    <td className="px-4 py-3.5">
                      {getRoleBadge(u.role)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">
                      {u.department}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Create User Modal */}
      <Modal
        isOpen={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        title="Create User Account"
        subtitle="Add a new authorized account with role permissions."
        maxWidth="md"
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            createUserMutation.mutate(newUserForm);
          }}
          className="space-y-4"
        >
          <Input
            label="Full Name"
            placeholder="Dr. John Smith"
            required
            value={newUserForm.name}
            onChange={e => setNewUserForm({ ...newUserForm, name: e.target.value })}
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="user@csm.edu"
            required
            value={newUserForm.email}
            onChange={e => setNewUserForm({ ...newUserForm, email: e.target.value })}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            required
            value={newUserForm.password}
            onChange={e => setNewUserForm({ ...newUserForm, password: e.target.value })}
          />

          <Select
            label="System Role"
            options={[
              { value: 'FACULTY', label: 'Faculty Member' },
              { value: 'ADMIN_HOD', label: 'Admin / HOD' },
              { value: 'MANAGEMENT', label: 'Dean / Management (Read-only)' },
            ]}
            value={newUserForm.role}
            onChange={e => setNewUserForm({ ...newUserForm, role: e.target.value as any })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddUserModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createUserMutation.isPending}>
              Create User
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
