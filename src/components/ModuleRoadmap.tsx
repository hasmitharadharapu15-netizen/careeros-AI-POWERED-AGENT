import React, { useState } from 'react';
import { RefreshCw, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { apiFetch } from '../api';
import type { TwinPayload } from '../types';

interface ModuleRoadmapProps {
  twin: TwinPayload;
  onTwinUpdate: (updated: TwinPayload) => void;
}

export const ModuleRoadmap: React.FC<ModuleRoadmapProps> = ({ twin, onTwinUpdate }) => {
  const [phaseFilter, setPhaseFilter] = useState<'All' | 'Daily' | 'Weekly' | 'Monthly' | 'Long-Term'>('All');
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState('');

  const roadmap = twin.snapshot.roadmap;
  const completedCount = roadmap.filter((r) => r.status === 'completed').length;
  const progressPercent = roadmap.length ? Math.round((completedCount / roadmap.length) * 100) : 0;
  const todayStr = new Date().toISOString().slice(0, 10);
  const overdueOrMissed = roadmap.filter((r) => r.status === 'missed' || (r.status !== 'completed' && r.due_date < todayStr));

  const filtered = phaseFilter === 'All' ? roadmap : roadmap.filter((r) => r.phase === phaseFilter);

  const handleGenerate = async () => {
    setLoading(true);
    setBanner('');
    try {
      const updated = await apiFetch<TwinPayload>('/api/roadmap/generate', {
        method: 'POST',
        body: JSON.stringify({ targetRole: twin.snapshot.profile.target_role }),
      });
      onTwinUpdate(updated);
      setBanner('Personalized roadmap regenerated based on your current skill gaps, daily hours, and academic year.');
    } catch (err: any) {
      setBanner(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      const updated = await apiFetch<TwinPayload>(`/api/roadmap/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      onTwinUpdate(updated);
    } catch (err: any) {
      setBanner(err.message);
    }
  };

  const handleRecover = async () => {
    setLoading(true);
    setBanner('');
    try {
      const data = await apiFetch<{ message: string } & TwinPayload>('/api/roadmap/recover', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      onTwinUpdate(data);
      setBanner(data.message);
    } catch (err: any) {
      setBanner(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-blue-800">Module 02 · Personalized Career Roadmap</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            {twin.snapshot.profile.target_role} Execution Plan
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Calibrated to {twin.snapshot.profile.academic_year} · {twin.snapshot.profile.daily_hours} hrs/day · {completedCount}/{roadmap.length} milestones completed ({progressPercent}%)
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="h-4 w-4" />
            {roadmap.length ? 'Regenerate Roadmap' : 'Generate Roadmap'}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>Overall Roadmap Completion</span>
          <span className="font-mono tabular-nums">{progressPercent}%</span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full bg-blue-800 transition-all" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      {/* Career Recovery Engine */}
      {overdueOrMissed.length > 0 && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-amber-300 bg-amber-50 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <h2 className="font-display text-base font-bold text-amber-950">
                Career Recovery Engine: {overdueOrMissed.length} Missed or Overdue Task(s)
              </h2>
              <p className="mt-1 text-xs text-amber-900">
                Falling behind does not erase your progress. Activate Recovery to automatically space unfinished tasks across upcoming days based on your {twin.snapshot.profile.daily_hours} hrs/day schedule.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRecover}
            disabled={loading}
            className="rounded-lg bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            Recover & Rebalance Schedule
          </button>
        </div>
      )}

      {banner && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
          {banner}
        </div>
      )}

      {/* Phase Filters */}
      <div className="flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1 w-fit">
        {(['All', 'Daily', 'Weekly', 'Monthly', 'Long-Term'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPhaseFilter(p)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              phaseFilter === p ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">No tasks in this roadmap view yet. Click "Generate Roadmap" to create your personalized milestones.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const isOverdue = item.status === 'missed' || (item.status !== 'completed' && item.due_date < todayStr);
            return (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-blue-800">{item.phase}</span>
                      <span>·</span>
                      <span>Type: {item.milestone_type}</span>
                      <span>·</span>
                      <span className="font-mono">Due {item.due_date}</span>
                      <span>·</span>
                      <span className="font-mono">{item.estimated_hours}h</span>
                      {item.skill_dependency && (
                        <>
                          <span>·</span>
                          <span>Prerequisite: {item.skill_dependency}</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{item.description}</p>

                    <ul className="mt-3 space-y-1 text-xs text-slate-700">
                      {item.action_steps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-mono text-slate-400">0{i + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        item.status === 'completed'
                          ? 'text-emerald-700'
                          : isOverdue
                            ? 'text-red-700'
                            : item.status === 'recovered'
                              ? 'text-amber-700'
                              : 'text-slate-700'
                      }`}
                    >
                      {item.status === 'completed' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {item.status === 'completed'
                        ? 'Completed'
                        : isOverdue
                          ? 'Overdue / Missed'
                          : item.status === 'recovered'
                            ? 'Recovered'
                            : item.status === 'in_progress'
                              ? 'In Progress'
                              : 'Pending'}
                    </span>

                    <div className="flex flex-wrap gap-1.5">
                      {item.status !== 'completed' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(item.id, 'completed')}
                          className="rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                        >
                          Mark Completed
                        </button>
                      )}
                      {item.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(item.id, 'in_progress')}
                          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          Start
                        </button>
                      )}
                      {item.status !== 'completed' && item.status !== 'missed' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(item.id, 'missed')}
                          className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 cursor-pointer"
                        >
                          Flag Missed
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
