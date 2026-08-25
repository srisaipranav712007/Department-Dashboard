import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useFilter } from '../context/FilterContext';
import { useSocket } from '../context/SocketContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import {
  Settings,
  User,
  Sliders,
  Server,
  Database,
  Wifi,
  Moon,
  Sun,
  Lock,
  CheckCircle2,
  Save,
  Bell,
  Shield,
  Building,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { academicYear, setAcademicYear, semester, setSemester } = useFilter();
  const { pingLatency, isConnected } = useSocket();

  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'system'>('profile');

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: user?.name || 'Naveen',
    email: user?.email || 'csma@gmail.com',
    phone: user?.phone || '+91 98765 43210',
    department: user?.department || 'Computer Science & Mathematics',
  });

  // Password State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Notification Preferences
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    browserAlerts: true,
    accreditationReminders: true,
    placementUpdates: true,
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <Settings className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your personal profile, account preferences, and institutional system configurations.
          </p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'profile'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <User className="w-4 h-4" />
          Profile Management
        </button>

        <button
          onClick={() => setActiveTab('preferences')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'preferences'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Sliders className="w-4 h-4" />
          Account Preferences
        </button>

        <button
          onClick={() => setActiveTab('system')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'system'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Server className="w-4 h-4" />
          System Configurations
        </button>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      {/* TAB 1: Profile Management */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* User Profile Card */}
          <Card className="p-6 flex flex-col items-center text-center space-y-4 lg:col-span-1">
            <div className="relative">
              <div className="h-24 w-24 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white text-2xl font-black shadow-lg">
                {profileForm.name?.slice(0, 2).toUpperCase() || 'NA'}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {profileForm.name}
              </h3>
              <p className="text-xs text-slate-500 font-mono mt-0.5">{profileForm.email}</p>
              <div className="mt-2">
                <Badge variant="purple" className="uppercase tracking-wider">
                  {user?.role?.replace('_', ' ') || 'Admin HOD'}
                </Badge>
              </div>
            </div>

            <div className="w-full pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-left">
              <div className="flex justify-between py-1">
                <span className="text-slate-400 font-medium">Department</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 text-right">CSM</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400 font-medium">Institution</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 text-right">Vaagdevi COE</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400 font-medium">Status</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">● Active</span>
              </div>
            </div>
          </Card>

          {/* Edit Profile Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
                Personal Information
              </h3>
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    value={profileForm.name}
                    onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    value={profileForm.email}
                    onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Phone Number"
                    value={profileForm.phone}
                    onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                  <Input
                    label="Department"
                    value={profileForm.department}
                    onChange={e => setProfileForm({ ...profileForm, department: e.target.value })}
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" variant="primary" leftIcon={<Save className="w-4 h-4" />}>
                    Save Changes
                  </Button>
                </div>
              </form>
            </Card>

            {/* Change Password */}
            <Card className="p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-500" />
                Change Password
              </h3>
              <form
                onSubmit={e => {
                  e.preventDefault();
                  setSavedSuccess(true);
                  setTimeout(() => setSavedSuccess(false), 3000);
                  setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                }}
                className="space-y-4"
              >
                <Input
                  label="Current Password"
                  type="password"
                  placeholder="••••••••"
                  value={passwordForm.currentPassword}
                  onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="New Password"
                    type="password"
                    placeholder="••••••••"
                    value={passwordForm.newPassword}
                    onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  />
                  <Input
                    label="Confirm New Password"
                    type="password"
                    placeholder="••••••••"
                    value={passwordForm.confirmPassword}
                    onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" variant="secondary">
                    Update Password
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: Account Preferences */}
      {activeTab === 'preferences' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Display & Appearance
            </h3>

            <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Theme Mode</p>
                <p className="text-xs text-slate-500">Switch between light and dark mode appearance.</p>
              </div>
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" /> Dark Mode Active
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-indigo-600" /> Light Mode Active
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Default Academic Year View
                </label>
                <select
                  value={academicYear}
                  onChange={e => setAcademicYear(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="2025-26">AY 2025-26 (Current)</option>
                  <option value="2024-25">AY 2024-25</option>
                  <option value="2023-24">AY 2023-24</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Default Semester Filter
                </label>
                <select
                  value={semester}
                  onChange={e => setSemester(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="ALL">All Semesters</option>
                  <option value="ODD">Odd Semesters (1, 3, 5, 7)</option>
                  <option value="EVEN">Even Semesters (2, 4, 6, 8)</option>
                </select>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-500" />
              Notifications Preferences
            </h3>

            <div className="space-y-4 text-xs">
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 cursor-pointer">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Email Notifications</p>
                  <p className="text-slate-500">Receive important departmental reports via email.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.emailAlerts}
                  onChange={e => setNotifications({ ...notifications, emailAlerts: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 cursor-pointer">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Browser Real-Time Alerts</p>
                  <p className="text-slate-500">Show instant pop-up notifications for live events.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.browserAlerts}
                  onChange={e => setNotifications({ ...notifications, browserAlerts: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 cursor-pointer">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Accreditation Deadline Reminders</p>
                  <p className="text-slate-500">Receive reminders for NBA / NAAC evidence submission.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.accreditationReminders}
                  onChange={e => setNotifications({ ...notifications, accreditationReminders: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
              </label>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: System Configurations */}
      {activeTab === 'system' && (
        <div className="space-y-6">
          {/* System Infrastructure Telemetry */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400">
                  <Server className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Backend Server</p>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">Node.js + Express API</h4>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                    ● Active on Port 5000
                  </p>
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
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">Prisma ORM (MongoDB Atlas)</h4>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                    ● Connected & Synced
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400">
                  <Wifi className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Real-Time Gateway</p>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">Socket.IO Live Hub</h4>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                    ● Connected ({pingLatency}ms Latency)
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Department Institutional Configuration */}
          <Card className="p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Building className="w-4 h-4 text-indigo-500" />
              Institutional Department Configuration
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-400">Department Name</span>
                <p className="font-bold text-slate-900 dark:text-white mt-1">
                  Computer Science & Mathematics (CSM)
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-400">Institution</span>
                <p className="font-bold text-slate-900 dark:text-white mt-1">
                  Vaagdevi College of Engineering
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-400">Accreditation Status</span>
                <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  NBA Tier-1 & NAAC A Active
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
