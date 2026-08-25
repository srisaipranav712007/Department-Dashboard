import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
  School,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
  Briefcase,
  Sparkles,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('csma@gmail.com');
  const [password, setPassword] = useState('1234567');
  const [role, setRole] = useState('ADMIN_HOD');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const success = await login(email, password);
    if (success) {
      navigate('/');
    } else {
      setError('Invalid email or password credentials.');
    }
  };

  const handleRoleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedRole = e.target.value;
    setRole(selectedRole);
    if (selectedRole === 'ADMIN_HOD') {
      setEmail('csma@gmail.com');
      setPassword('1234567');
    } else if (selectedRole === 'STUDENT') {
      setEmail('student@csm.edu'); // Note: Seed script doesn't create this specific email by default, but it's a placeholder
      setPassword('student123');
    } else if (selectedRole === 'FACULTY') {
      setEmail('faculty@csm.edu');
      setPassword('faculty123');
    } else if (selectedRole === 'MANAGEMENT') {
      setEmail('management@csm.edu');
      setPassword('mgmt123');
    }
  };

  const handleQuickLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
    const success = await login(demoEmail, demoPass);
    if (success) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-slate-50 dark:bg-slate-950">
      {/* College Banner */}
      <div className="w-full bg-white border-b border-slate-200 shadow-sm flex items-center justify-center flex-shrink-0 h-[96px] overflow-hidden px-4 py-1.5">
        <img
          src="/college-logo.png"
          alt="Vaagdevi College of Engineering"
          className="h-full w-auto max-w-full object-contain"
        />
      </div>

      <div className="flex-1 flex items-center justify-center p-4 w-full">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Logo Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-xl shadow-indigo-500/25">
            <School className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            CSM MANAGEMENT
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Computer Science & Mathematics Department Analytics
          </p>
        </div>

        {/* Login Card */}
        <Card className="p-6 sm:p-8 shadow-xl border border-slate-200/80 dark:border-slate-800">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-600 dark:text-rose-400">
                {error}
              </div>
            )}

            <Input
              label="Institutional Email"
              type="email"
              placeholder="user@csm.edu"
              required
              leftIcon={<Mail className="w-4 h-4" />}
              value={email}
              onChange={e => setEmail(e.target.value)}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              required
              leftIcon={<Lock className="w-4 h-4" />}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Login Role
              </label>
              <select
                value={role}
                onChange={handleRoleSelectChange}
                className="w-full h-10 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-slate-100"
              >
                <option value="ADMIN_HOD">Admin / HOD</option>
                <option value="FACULTY">Faculty Member</option>
                <option value="STUDENT">Student</option>
                <option value="MANAGEMENT">Management / Dean</option>
              </select>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In to Command Center
            </Button>
          </form>

          {/* Role Selection / Demo Accounts */}
          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider text-center mb-3">
              Select Your Role (Quick Login)
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleQuickLogin('student@csm.edu', 'student123')}
                className="p-3 rounded-xl border border-blue-200 dark:border-blue-800/80 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-center transition-all group flex flex-col items-center justify-center"
              >
                <GraduationCap className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="block text-xs font-bold text-slate-900 dark:text-white">
                  Student
                </span>
                <span className="text-[10px] text-slate-400">View Grades & Events</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('faculty@csm.edu', 'faculty123')}
                className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-800/80 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-center transition-all group flex flex-col items-center justify-center"
              >
                <UserCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="block text-xs font-bold text-slate-900 dark:text-white">
                  Faculty
                </span>
                <span className="text-[10px] text-slate-400">Update Records</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('csma@gmail.com', '1234567')}
                className="p-3 rounded-xl border border-indigo-200 dark:border-indigo-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-center transition-all group flex flex-col items-center justify-center"
              >
                <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="block text-xs font-bold text-slate-900 dark:text-white">
                  Admin (HOD)
                </span>
                <span className="text-[10px] text-slate-400">Full Access</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('management@csm.edu', 'mgmt123')}
                className="p-3 rounded-xl border border-amber-200 dark:border-amber-800/80 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-center transition-all group flex flex-col items-center justify-center"
              >
                <Briefcase className="w-5 h-5 text-amber-600 dark:text-amber-400 mb-1 group-hover:scale-110 transition-transform" />
                <span className="block text-xs font-bold text-slate-900 dark:text-white">
                  Management
                </span>
                <span className="text-[10px] text-slate-400">Read-Only</span>
              </button>
            </div>
          </div>
        </Card>
      </div>
      </div>
    </div>
  );
};
