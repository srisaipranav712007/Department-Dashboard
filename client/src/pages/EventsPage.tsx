import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { mockEventsList } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import {
  Calendar,
  Plus,
  Search,
  Users,
  MapPin,
  Clock,
  Sparkles,
  Award,
  Trash2,
  ExternalLink,
} from 'lucide-react';

export const EventsPage: React.FC = () => {
  const { isFaculty, isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [form, setForm] = useState({
    eventName: '',
    eventType: 'WORKSHOP',
    startDate: new Date().toISOString().split('T')[0],
    venue: 'CSM Seminar Hall, Block B',
    organizer: 'CSM Department & ACM Chapter',
    facultyCoordinatorId: '',
    studentCoordinator: '',
    participantsCount: 150,
    externalParticipants: 45,
    description: '',
    outcome: '',
    status: 'COMPLETED',
  });

  // Fetch Events
  const { data: eventResponse, isLoading } = useQuery({
    queryKey: ['events', search, typeFilter, statusFilter],
    queryFn: async () => {
      const res = await api.get(
        `/events?search=${encodeURIComponent(search)}&eventType=${typeFilter}&status=${statusFilter}`
      );
      return res.data;
    },
  });

  // Fetch Faculty dropdown
  const { data: facultyResponse } = useQuery({
    queryKey: ['faculty-dropdown'],
    queryFn: async () => {
      const res = await api.get('/faculty');
      return res.data.data;
    },
  });

  // Use API data when available, otherwise fall back to local mock events
  const rawEvents = eventResponse?.data || [];
  const baseEvents = rawEvents.length > 0 ? rawEvents : mockEventsList;

  // Client-side filtering for the mock fallback
  const events = useMemo(() => {
    let list = baseEvents;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (e: any) =>
          e.eventName?.toLowerCase().includes(q) ||
          e.organizer?.toLowerCase().includes(q) ||
          e.venue?.toLowerCase().includes(q)
      );
    }
    if (typeFilter !== 'ALL') list = list.filter((e: any) => e.eventType === typeFilter);
    if (statusFilter !== 'ALL') list = list.filter((e: any) => e.status === statusFilter);
    return list;
  }, [baseEvents, search, typeFilter, statusFilter]);

  const stats = eventResponse?.stats || {
    totalEvents: mockEventsList.length,
    upcomingCount: mockEventsList.filter(e => e.status === 'UPCOMING').length,
    completedCount: mockEventsList.filter(e => e.status === 'COMPLETED').length,
    totalParticipants: mockEventsList.reduce((acc, e) => acc + e.participantsCount, 0),
    externalParticipants: mockEventsList.reduce((acc, e) => acc + e.externalParticipants, 0),
  };
  const facultyList = facultyResponse || [];

  // Create Mutation
  const createEventMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      await api.post('/events', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsAddModalOpen(false);
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/events/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });

  const getEventTypeBadge = (type: string) => {
    switch (type) {
      case 'HACKATHON':
        return <Badge variant="warning">Hackathon</Badge>;
      case 'CONFERENCE':
        return <Badge variant="purple">Conference</Badge>;
      case 'FDP':
        return <Badge variant="success">FDP</Badge>;
      case 'WORKSHOP':
        return <Badge variant="info">Workshop</Badge>;
      case 'GUEST_LECTURE':
        return <Badge variant="neutral">Guest Lecture</Badge>;
      default:
        return <Badge variant="neutral">{type}</Badge>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Department Events & Academic Calendar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Workshops, national hackathons, technical symposiums, FDPs, and guest lecture series.
          </p>
        </div>

        {isFaculty && (
          <Button
            onClick={() => setIsAddModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
            variant="primary"
          >
            Create Department Event
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <span className="text-xs font-semibold text-slate-500">Total Events</span>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">{stats.totalEvents}</p>
        </Card>

        <Card className="p-4 text-center border-indigo-300 dark:border-indigo-700/50 bg-indigo-50/20 dark:bg-indigo-950/20">
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Total Attendees</span>
          <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-1">{stats.totalParticipants}</p>
          <span className="text-[10px] text-slate-400 mt-1 block">
            {stats.externalParticipants} external delegates
          </span>
        </Card>

        <Card className="p-4 text-center border-emerald-300 dark:border-emerald-700/50 bg-emerald-50/20 dark:bg-emerald-950/20">
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Completed Events</span>
          <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{stats.completedCount}</p>
        </Card>

        <Card className="p-4 text-center border-amber-300 dark:border-amber-700/50 bg-amber-50/20 dark:bg-amber-950/20">
          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">Upcoming Calendar</span>
          <p className="text-3xl font-black text-amber-600 dark:text-amber-400 mt-1">{stats.upcomingCount}</p>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search event name, venue, or organizer..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <Select
            options={[
              { value: 'ALL', label: 'All Event Types' },
              { value: 'HACKATHON', label: 'Hackathons' },
              { value: 'WORKSHOP', label: 'Workshops' },
              { value: 'CONFERENCE', label: 'Conferences & Symposiums' },
              { value: 'FDP', label: 'Faculty Development Programs' },
              { value: 'GUEST_LECTURE', label: 'Guest Lectures' },
              { value: 'CULTURAL', label: 'Cultural & Tech Fests' },
            ]}
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
          />

          <Select
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'UPCOMING', label: 'Upcoming Events' },
              { value: 'COMPLETED', label: 'Completed Events' },
            ]}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          />
        </div>
      </Card>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoading ? (
          <div className="col-span-full p-12 text-center text-sm text-slate-400">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="col-span-full p-12 text-center text-sm text-slate-400">No events found matching your search.</div>
        ) : (
          events.map((e: any) => (
            <Card key={e.id} hoverEffect className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  {getEventTypeBadge(e.eventType)}
                  <Badge variant={e.status === 'UPCOMING' ? 'warning' : 'neutral'} size="sm">
                    {e.status}
                  </Badge>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-3 leading-snug">
                  {e.eventName}
                </h3>

                <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {new Date(e.startDate).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{e.venue}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {e.participantsCount} Participants
                    </span>
                    <span className="text-slate-400">({e.externalParticipants} external)</span>
                  </div>

                  {e.facultyCoordinator && (
                    <p className="text-[11px] text-slate-500 pt-1">
                      Coordinator: <span className="font-semibold text-slate-700 dark:text-slate-300">{e.facultyCoordinator.name}</span>
                    </p>
                  )}
                </div>

                {e.outcome && (
                  <p className="mt-3 text-xs text-slate-500 line-clamp-2 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                    💡 {e.outcome}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase">
                  AY {e.academicYear}
                </span>

                {isAdmin && (
                  <button
                    onClick={() => {
                      if (confirm(`Delete event "${e.eventName}"?`)) {
                        deleteMutation.mutate(e.id);
                      }
                    }}
                    className="p-1 rounded text-slate-400 hover:text-rose-500"
                    title="Delete event"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Create Event Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Schedule Department Event"
        subtitle="Organize workshops, symposiums, hackathons, and guest lectures."
        maxWidth="lg"
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            createEventMutation.mutate(form);
          }}
          className="space-y-4"
        >
          <Input
            label="Event Name"
            placeholder="e.g. CSM Innovate 2025 - National Hackathon"
            required
            value={form.eventName}
            onChange={e => setForm({ ...form, eventName: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Event Type"
              options={[
                { value: 'WORKSHOP', label: 'Workshop' },
                { value: 'HACKATHON', label: 'Hackathon' },
                { value: 'CONFERENCE', label: 'Conference / Symposium' },
                { value: 'FDP', label: 'Faculty Development Program' },
                { value: 'GUEST_LECTURE', label: 'Guest Lecture' },
                { value: 'TECHNICAL', label: 'Technical Competition' },
                { value: 'CULTURAL', label: 'Cultural / Fest' },
              ]}
              value={form.eventType}
              onChange={e => setForm({ ...form, eventType: e.target.value })}
            />

            <Select
              label="Status"
              options={[
                { value: 'UPCOMING', label: 'Upcoming Event' },
                { value: 'COMPLETED', label: 'Completed' },
              ]}
              value={form.status}
              onChange={e => setForm({ ...form, status: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Event Date"
              type="date"
              required
              value={form.startDate}
              onChange={e => setForm({ ...form, startDate: e.target.value })}
            />

            <Input
              label="Venue / Platform"
              placeholder="Central Auditorium & CSM Labs"
              required
              value={form.venue}
              onChange={e => setForm({ ...form, venue: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Estimated Participants"
              type="number"
              value={form.participantsCount}
              onChange={e => setForm({ ...form, participantsCount: Number(e.target.value) })}
            />

            <Input
              label="External Participants"
              type="number"
              value={form.externalParticipants}
              onChange={e => setForm({ ...form, externalParticipants: Number(e.target.value) })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Faculty Coordinator
            </label>
            <select
              value={form.facultyCoordinatorId}
              onChange={e => setForm({ ...form, facultyCoordinatorId: e.target.value })}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
            >
              <option value="">-- Select Faculty Lead --</option>
              {facultyList.map((f: any) => (
                <option key={f.id} value={f.id} className="dark:bg-slate-800">
                  {f.name} ({f.designation})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Key Outcomes / Summary"
            placeholder="High engagement, 15 research collaborations initiated..."
            value={form.outcome}
            onChange={e => setForm({ ...form, outcome: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createEventMutation.isPending}>
              Schedule Event
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
