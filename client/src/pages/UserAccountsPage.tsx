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
  Users,
  Plus,
  Search,
  ShieldCheck,
  GraduationCap,
  UserCheck,
  Briefcase,
  UserPlus,
} from 'lucide-react';

export const UserAccountsPage: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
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
      const res = await api.get('/users');
      return res.data;
    },
  });

  const usersList = usersResponse?.users || [];

  const createUserMutation = useMutation({
    mutationFn: async (data: typeof newUserForm) => {
      await api.post('/auth/register', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsAddUserModalOpen(false);
      setNewUserForm({
        name: '',
        email: '',
        password: '',
        role: 'FACULTY',
        department: 'Computer Science & Mathematics',
        phone: '',
      });
    },
  });

  const filteredUsers = usersList.filter((u: any) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.department?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN_HOD':
        return (
          <Badge variant="purple" className="flex items-center gap-1 w-fit">
            <ShieldCheck className="w-3 h-3" /> Admin / HOD
          </Badge>
        );
      case 'FACULTY':
        return (
          <Badge variant="info" className="flex items-center gap-1 w-fit">
            <UserCheck className="w-3 h-3" /> Faculty Member
          </Badge>
        );
      case 'MANAGEMENT':
        return (
          <Badge variant="success" className="flex items-center gap-1 w-fit">
            <Briefcase className="w-3 h-3" /> Management / Dean
          </Badge>
        );
      case 'STUDENT':
        return (
          <Badge variant="neutral" className="flex items-center gap-1 w-fit">
            <GraduationCap className="w-3 h-3" /> Student
          </Badge>
        );
      default:
        return <Badge variant="neutral">{role}</Badge>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <Users className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            User Accounts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage institutional user accounts, credentials, and Role-Based Access Control (RBAC).
          </p>
        </div>

        {isAdmin && (
          <Button
            onClick={() => setIsAddUserModalOpen(true)}
            leftIcon={<UserPlus className="w-4 h-4" />}
            variant="primary"
          >
            Create User Account
          </Button>
        )}
      </div>

      {/* Role Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Admins & HODs</p>
            <h4 className="text-lg font-black text-slate-900 dark:text-white">
              {usersList.filter((u: any) => u.role === 'ADMIN_HOD').length}
            </h4>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/80 text-sky-600 dark:text-sky-400">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Faculty Members</p>
            <h4 className="text-lg font-black text-slate-900 dark:text-white">
              {usersList.filter((u: any) => u.role === 'FACULTY').length}
            </h4>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Management</p>
            <h4 className="text-lg font-black text-slate-900 dark:text-white">
              {usersList.filter((u: any) => u.role === 'MANAGEMENT').length}
            </h4>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Students</p>
            <h4 className="text-lg font-black text-slate-900 dark:text-white">
              {usersList.filter((u: any) => u.role === 'STUDENT').length}
            </h4>
          </div>
        </Card>
      </div>

      {/* Filter and Table */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, email, or department..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-semibold">Filter Role:</span>
            <select
              value={roleFilter}
              onChange={e => setRoleFilter(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN_HOD">Admin / HOD</option>
              <option value="FACULTY">Faculty</option>
              <option value="MANAGEMENT">Management</option>
              <option value="STUDENT">Student</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">User</th>
                <th className="px-4 py-3.5">Email Address</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Department</th>
                <th className="px-4 py-3.5 text-right">Created Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    Loading accounts...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No user accounts found matching filter criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u: any) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {u.name?.slice(0, 2).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{u.name}</p>
                          <p className="text-[10px] text-slate-400">{u.phone || 'No phone set'}</p>
                        </div>
                      </div>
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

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
            label="Institutional Email"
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
              { value: 'STUDENT', label: 'Student' },
            ]}
            value={newUserForm.role}
            onChange={e => setNewUserForm({ ...newUserForm, role: e.target.value as any })}
          />

          <Input
            label="Phone Number (Optional)"
            placeholder="+91 98765 43210"
            value={newUserForm.phone}
            onChange={e => setNewUserForm({ ...newUserForm, phone: e.target.value })}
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
