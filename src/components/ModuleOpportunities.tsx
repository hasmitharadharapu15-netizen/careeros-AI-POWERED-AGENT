import React, { useEffect, useState } from 'react';
import { ExternalLink, Search, ShieldCheck, Info } from 'lucide-react';
import { apiFetch } from '../api';
import type { TwinPayload } from '../types';

interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  type: string;
  domain: string;
  location: string;
  eligibility: string;
  experience: string;
  deadline: string;
  skills: string[];
  verificationStatus: 'Verified Official Portal' | 'Sample / Demo Listing';
  applyUrl: string;
  instructions: string;
  trackedStatus: string | null;
  trackedNotes: string;
}

interface ModuleOpportunitiesProps {
  onTwinUpdate: (updated: TwinPayload) => void;
}

export const ModuleOpportunities: React.FC<ModuleOpportunitiesProps> = ({ onTwinUpdate }) => {
  const [items, setItems] = useState<OpportunityItem[]>([]);
  const [typeFilter, setTypeFilter] = useState('All');
  const [expFilter, setExpFilter] = useState('All');
  const [verFilter, setVerFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');

  const loadOpportunities = async () => {
    const data = await apiFetch<{ opportunities: OpportunityItem[] }>('/api/opportunities');
    setItems(data.opportunities);
  };

  useEffect(() => {
    loadOpportunities().catch(console.error);
  }, []);

  const handleTrackStatus = async (item: OpportunityItem, status: string) => {
    setMsg('');
    try {
      const updated = await apiFetch<TwinPayload>('/api/opportunities/track', {
        method: 'POST',
        body: JSON.stringify({
          opportunity_id: item.id,
          title: item.title,
          company: item.organization,
          type: item.type,
          status,
          deadline: item.deadline,
          notes: item.trackedNotes || '',
        }),
      });
      onTwinUpdate(updated);
      await loadOpportunities();
      setMsg(`Updated "${item.title}" to status: ${status}`);
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  const types = ['All', 'Internship', 'Hackathon', 'Workshop', 'Training', 'Competition', 'Certification', 'Scholarship', 'Entry-Level Job'];
  const filtered = items.filter((item) => {
    const matchType = typeFilter === 'All' || item.type === typeFilter;
    const matchExp = expFilter === 'All' || item.experience === expFilter;
    const matchVer = verFilter === 'All' || item.verificationStatus === verFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.organization.toLowerCase().includes(q) ||
      item.skills.some((s) => s.toLowerCase().includes(q)) ||
      item.location.toLowerCase().includes(q);
    return matchType && matchExp && matchVer && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-semibold text-blue-800">Module 05 · Career Opportunities</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
          Verified Official Portals & Sample Opportunity Tracker
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Filter internships, open-source fellowships, competitions, workshops, and scholarships. Verified official portals link directly to authentic organizations; demo entries are explicitly marked as sample listings.
        </p>
      </div>

      {/* Transparency Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-800" />
        <div>
          <span className="font-semibold text-slate-900">Verification Integrity: </span>
          CareerOS never invents live company vacancies or deadlines. Listings marked <span className="font-semibold text-emerald-700">Verified Official Portal</span> point to official public student programs, while entries marked <span className="font-semibold text-amber-700">Sample / Demo Listing</span> are realistic practice scenarios for testing your application pipeline.
        </div>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          {msg}
        </div>
      )}

      {/* Filter Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by skill (Python, SQL...), location, or title"
              className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-xs focus:border-blue-800 focus:outline-none"
            />
          </div>
          <select
            value={expFilter}
            onChange={(e) => setExpFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="All">All Experience Levels</option>
            <option value="Beginner / No Exp">Beginner / No Exp</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Final Year / Fresher">Final Year / Fresher</option>
          </select>
          <select
            value={verFilter}
            onChange={(e) => setVerFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="All">All Listing Types</option>
            <option value="Verified Official Portal">Verified Official Portal</option>
            <option value="Sample / Demo Listing">Sample / Demo Listing</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {types.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                typeFilter === t ? 'bg-blue-800 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Results List */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((item) => (
          <div key={item.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-blue-800">{item.type} · {item.domain}</span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    item.verificationStatus === 'Verified Official Portal' ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {item.verificationStatus}
                </span>
              </div>

              <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900">{item.title}</h2>
              <div className="text-xs font-medium text-slate-600">{item.organization} · {item.location}</div>

              <div className="mt-3 space-y-1 text-xs text-slate-600">
                <div><span className="font-semibold text-slate-800">Eligibility:</span> {item.eligibility} ({item.experience})</div>
                <div><span className="font-semibold text-slate-800">Required Skills:</span> {item.skills.join(', ')}</div>
                <div><span className="font-semibold text-slate-800">Deadline:</span> <span className="font-mono">{item.deadline}</span></div>
                <div className="pt-1 text-slate-700">{item.instructions}</div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600">Pipeline:</label>
                <select
                  value={item.trackedStatus || ''}
                  onChange={(e) => e.target.value && handleTrackStatus(item, e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                >
                  <option value="">Track Application...</option>
                  <option value="Saved">Saved</option>
                  <option value="Preparing">Preparing</option>
                  <option value="Applied">Applied</option>
                  <option value="Interviewing">Interviewing</option>
                  <option value="Offer">Offer</option>
                </select>
              </div>

              {item.verificationStatus === 'Verified Official Portal' ? (
                <a
                  href={item.applyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 hover:underline"
                >
                  Official Portal <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => handleTrackStatus(item, item.trackedStatus || 'Preparing')}
                  className="text-xs font-semibold text-slate-700 underline cursor-pointer"
                >
                  {item.trackedStatus ? `Tracked (${item.trackedStatus})` : 'Save Demo Practice'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
