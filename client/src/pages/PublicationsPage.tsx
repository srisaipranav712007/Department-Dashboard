import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { mockPublications } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import {
  BookOpen,
  Plus,
  Search,
  ExternalLink,
  Trash2,
  FileText,
  User,
  Calendar,
  Quote,
  Sparkles,
} from 'lucide-react';

export const PublicationsPage: React.FC = () => {
  const { isFaculty, isAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [indexingFilter, setIndexingFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [form, setForm] = useState({
    paperTitle: '',
    authors: '',
    journalOrConference: '',
    publicationType: 'JOURNAL',
    publicationYear: new Date().getFullYear(),
    doi: '',
    publisher: 'IEEE',
    indexing: 'SCOPUS',
    citationCount: 0,
    publicationUrl: '',
  });

  // Fetch Publications
  const { data: pubResponse, isLoading } = useQuery({
    queryKey: ['publications', search, indexingFilter, typeFilter],
    queryFn: async () => {
      const res = await api.get(
        `/publications?search=${encodeURIComponent(search)}&indexing=${indexingFilter}&publicationType=${typeFilter}`
      );
      return res.data;
    },
  });

  const publications = (pubResponse?.data && pubResponse.data.length > 0) ? pubResponse.data : mockPublications;
  const stats = pubResponse?.stats || {
    total: publications.length,
    totalCitations: publications.reduce((acc: number, p: any) => acc + (p.citationCount || 0), 0),
    scopusIndexed: publications.filter((p: any) => p.indexing?.toLowerCase().includes('scopus') || p.indexing?.toLowerCase().includes('sci')).length,
    hIndexEst: 14,
  };

  // Create Mutation
  const createPubMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      await api.post('/publications', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publications'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsAddModalOpen(false);
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/publications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publications'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });

  const getIndexingBadge = (indexing: string) => {
    switch (indexing) {
      case 'SCOPUS':
        return <Badge variant="purple">Scopus Indexed</Badge>;
      case 'WEB_OF_SCIENCE':
        return <Badge variant="success">Web of Science (WoS)</Badge>;
      case 'IEEE':
        return <Badge variant="info">IEEE Xplore</Badge>;
      default:
        return <Badge variant="neutral">{indexing}</Badge>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Research Publications & Citations Repository
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Institutional repository for Scopus, Web of Science, IEEE journals, conference papers, and granted patents.
          </p>
        </div>

        {isFaculty && (
          <Button
            onClick={() => setIsAddModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
            variant="primary"
          >
            Add Research Paper
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <span className="text-xs font-semibold text-slate-500">Total Publications</span>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{stats.total}</p>
        </Card>

        <Card className="p-4 text-center border-purple-300 dark:border-purple-700/50 bg-purple-50/20 dark:bg-purple-950/20">
          <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">Scopus Indexed</span>
          <p className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1">{stats.scopusCount}</p>
        </Card>

        <Card className="p-4 text-center border-emerald-300 dark:border-emerald-700/50 bg-emerald-50/20 dark:bg-emerald-950/20">
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Web of Science</span>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{stats.wosCount}</p>
        </Card>

        <Card className="p-4 text-center border-amber-300 dark:border-amber-700/50 bg-amber-50/20 dark:bg-amber-950/20">
          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">Total Citations</span>
          <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{stats.totalCitations}</p>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by Paper Title, Author, Journal, or DOI..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <Select
            options={[
              { value: 'ALL', label: 'All Indexing Databases' },
              { value: 'SCOPUS', label: 'Scopus' },
              { value: 'WEB_OF_SCIENCE', label: 'Web of Science (WoS)' },
              { value: 'IEEE', label: 'IEEE Xplore' },
              { value: 'UGC_CARE', label: 'UGC CARE' },
            ]}
            value={indexingFilter}
            onChange={e => setIndexingFilter(e.target.value)}
          />

          <Select
            options={[
              { value: 'ALL', label: 'All Publication Types' },
              { value: 'JOURNAL', label: 'International Journal' },
              { value: 'CONFERENCE', label: 'Conference Proceeding' },
              { value: 'PATENT', label: 'Granted Patent' },
              { value: 'BOOK_CHAPTER', label: 'Book Chapter' },
            ]}
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
          />
        </div>
      </Card>

      {/* Publications Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Research Paper Title & Authors</th>
                <th className="px-4 py-3.5">Journal / Venue</th>
                <th className="px-4 py-3.5">Indexing</th>
                <th className="px-4 py-3.5">Year</th>
                <th className="px-4 py-3.5">Citations</th>
                <th className="px-4 py-3.5 text-right">Links / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">Loading publications repository...</td>
                </tr>
              ) : publications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">No publications found matching your search.</td>
                </tr>
              ) : (
                publications.map((p: any) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5 max-w-md">
                      <p className="font-bold text-slate-900 dark:text-white text-sm leading-snug">
                        {p.paperTitle}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 truncate">
                        <User className="w-3 h-3 text-slate-400 shrink-0" />
                        {p.authors}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                        {p.journalOrConference}
                      </span>
                      <span className="text-slate-400 text-[11px]">
                        {p.publisher} • {p.publicationType}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      {getIndexingBadge(p.indexing)}
                    </td>

                    <td className="px-4 py-3.5 font-bold text-slate-700 dark:text-slate-300">
                      {p.publicationYear}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                        <Quote className="w-3.5 h-3.5" />
                        <span>{p.citationCount}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {p.doi && (
                          <a
                            href={`https://doi.org/${p.doi}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 flex items-center gap-1 text-[11px] font-semibold"
                            title="Open DOI"
                          >
                            <span>DOI</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}

                        {isAdmin && (
                          <button
                            onClick={() => {
                              if (confirm(`Delete paper "${p.paperTitle}"?`)) {
                                deleteMutation.mutate(p.id);
                              }
                            }}
                            className="p-1 rounded text-slate-400 hover:text-rose-500"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Publication Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Research Publication"
        subtitle="Log papers published in indexed journals, conferences, or patents."
        maxWidth="lg"
      >
        <form
          onSubmit={e => {
            e.preventDefault();
            createPubMutation.mutate(form);
          }}
          className="space-y-4"
        >
          <Input
            label="Paper Title"
            placeholder="e.g. Deep Generative Adversarial Networks for..."
            required
            value={form.paperTitle}
            onChange={e => setForm({ ...form, paperTitle: e.target.value })}
          />

          <Input
            label="Author List (Comma separated)"
            placeholder="Dr. Rajeshwari Sharma, Aarav Patel, et al."
            required
            value={form.authors}
            onChange={e => setForm({ ...form, authors: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Journal / Conference Venue"
              placeholder="IEEE Transactions on Medical Imaging"
              required
              value={form.journalOrConference}
              onChange={e => setForm({ ...form, journalOrConference: e.target.value })}
            />

            <Select
              label="Publication Type"
              options={[
                { value: 'JOURNAL', label: 'Journal Article' },
                { value: 'CONFERENCE', label: 'Conference Proceeding' },
                { value: 'PATENT', label: 'Patent' },
                { value: 'BOOK_CHAPTER', label: 'Book Chapter' },
              ]}
              value={form.publicationType}
              onChange={e => setForm({ ...form, publicationType: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Indexing"
              options={[
                { value: 'SCOPUS', label: 'Scopus' },
                { value: 'WEB_OF_SCIENCE', label: 'Web of Science' },
                { value: 'IEEE', label: 'IEEE Xplore' },
                { value: 'UGC_CARE', label: 'UGC CARE' },
                { value: 'OTHER', label: 'Other / Peer-reviewed' },
              ]}
              value={form.indexing}
              onChange={e => setForm({ ...form, indexing: e.target.value })}
            />

            <Input
              label="Year"
              type="number"
              value={form.publicationYear}
              onChange={e => setForm({ ...form, publicationYear: Number(e.target.value) })}
            />

            <Input
              label="Citations"
              type="number"
              value={form.citationCount}
              onChange={e => setForm({ ...form, citationCount: Number(e.target.value) })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="DOI (Digital Object Identifier)"
              placeholder="10.1109/TMI.2025.123456"
              value={form.doi}
              onChange={e => setForm({ ...form, doi: e.target.value })}
            />
            <Input
              label="Publisher"
              placeholder="IEEE / Elsevier / Springer / ACM"
              value={form.publisher}
              onChange={e => setForm({ ...form, publisher: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createPubMutation.isPending}>
              Add Publication
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
