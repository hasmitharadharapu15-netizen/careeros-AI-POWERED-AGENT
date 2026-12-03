import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { ArrowRight, AlertTriangle, CheckCircle2, Flame, BookOpen, FolderGit2, Briefcase } from 'lucide-react';
import type { ModuleId, TwinPayload } from '../types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

interface DashboardHomeProps {
  twin: TwinPayload;
  onNavigate: (module: ModuleId, trackHint?: string) => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({ twin, onNavigate }) => {
  const { snapshot, readiness, skillGaps, nextBestAction } = twin;
  const profile = snapshot.profile;
  const completedLessons = snapshot.lessons.filter((l) => l.status === 'completed').length;
  const pendingRoadmap = snapshot.roadmap.filter((r) => r.status !== 'completed').length;
  const completedProjects = snapshot.projects.filter((p) => p.status === 'completed').length;
  const avgMockScore = snapshot.mockTests.length
    ? Math.round(snapshot.mockTests.reduce((a, b) => a + b.score_percent, 0) / snapshot.mockTests.length)
    : 0;

  const historyLabels = snapshot.history.map((h) => h.recorded_at.slice(0, 10));
  const historyChartData = {
    labels: historyLabels.length ? historyLabels : ['Baseline'],
    datasets: [
      {
        label: 'Overall Readiness',
        data: snapshot.history.length ? snapshot.history.map((h) => h.overall_score) : [readiness.overallScore],
        borderColor: '#1E40AF',
        backgroundColor: 'rgba(30, 64, 175, 0.08)',
        fill: true,
        tension: 0.25,
      },
      {
        label: 'Verified Performance',
        data: snapshot.history.length ? snapshot.history.map((h) => h.verified_score) : [readiness.verifiedScore],
        borderColor: '#059669',
        borderDash: [4, 4],
        tension: 0.25,
      },
    ],
  };

  const categoryChartData = {
    labels: readiness.categories.map((c) => c.label),
    datasets: [
      {
        label: 'Verified Score',
        data: readiness.categories.map((c) => c.verified),
        backgroundColor: '#1E40AF',
        borderRadius: 4,
      },
      {
        label: 'Estimated Profile Score',
        data: readiness.categories.map((c) => c.estimated),
        backgroundColor: '#CBD5E1',
        borderRadius: 4,
      },
    ],
  };

  const beforeAfterChartData = {
    labels: skillGaps.gaps.map((g) => g.skill),
    datasets: [
      {
        label: 'Initial Baseline',
        data: skillGaps.gaps.map((g) => g.baselineRank),
        backgroundColor: '#94A3B8',
        borderRadius: 4,
      },
      {
        label: 'Current Level',
        data: skillGaps.gaps.map((g) => g.currentRank),
        backgroundColor: '#1E40AF',
        borderRadius: 4,
      },
      {
        label: 'Target Goal',
        data: skillGaps.gaps.map((g) => g.targetRank),
        backgroundColor: '#059669',
        borderRadius: 4,
      },
    ],
  };

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold text-blue-800">Career Digital Twin Overview</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {profile.full_name} — {profile.target_role}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {profile.academic_year} · {profile.degree || 'Degree not set'} {profile.branch ? `(${profile.branch})` : ''} · {profile.daily_hours} hrs/day pace
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('mentor')}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
          >
            Ask AI Career Mentor
          </button>
          <button
            type="button"
            onClick={() => onNavigate(nextBestAction.primaryAction.moduleTarget)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900 cursor-pointer whitespace-nowrap"
          >
            {nextBestAction.primaryAction.actionLabel}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Career Readiness</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">{readiness.overallScore}/100</div>
          <div className="mt-1 text-xs text-emerald-700 tabular-nums">Verified: {readiness.verifiedScore} · Est: {readiness.estimatedScore}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Learning Streak</span>
            <Flame className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">{profile.learning_streak} days</div>
          <div className="mt-1 text-xs text-slate-500">Active consistency</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Completed Lessons</span>
            <BookOpen className="h-4 w-4 text-blue-800" />
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">{completedLessons}/21</div>
          <div className="mt-1 text-xs text-slate-500">Verified tracks</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Pending Tasks</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">{pendingRoadmap}</div>
          <div className="mt-1 text-xs text-amber-700">{nextBestAction.missedCount > 0 ? `${nextBestAction.missedCount} overdue` : 'On schedule'}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Mock Test Avg</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">{avgMockScore}%</div>
          <div className="mt-1 text-xs text-slate-500">{snapshot.mockTests.length} attempt(s)</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Projects & Apps</span>
            <FolderGit2 className="h-4 w-4 text-slate-700" />
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">{completedProjects}/{snapshot.projects.length}</div>
          <div className="mt-1 text-xs text-slate-500">{snapshot.applications.length} tracked opps</div>
        </div>
      </div>

      {/* USP 2: Next Best Action Engine */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="text-xs font-semibold text-blue-800">Next Best Action Engine · Priority: {nextBestAction.primaryAction.urgency}</div>
            <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
              {nextBestAction.primaryAction.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              <span className="font-semibold text-slate-800">Why this matters now: </span>
              {nextBestAction.primaryAction.whyRecommended}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(nextBestAction.primaryAction.moduleTarget)}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 cursor-pointer"
              >
                {nextBestAction.primaryAction.actionLabel}
                <ArrowRight className="h-4 w-4" />
              </button>
              {nextBestAction.recoveryNeeded && (
                <button
                  type="button"
                  onClick={() => onNavigate('roadmap')}
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Recover {nextBestAction.missedCount} Overdue Task(s)
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 sm:grid-cols-2 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Daily Focus Queue</h3>
              <ul className="mt-3 space-y-2.5">
                {nextBestAction.dailyPriorities.length === 0 ? (
                  <li className="text-sm text-slate-500">No pending roadmap items. Generate a fresh roadmap!</li>
                ) : (
                  nextBestAction.dailyPriorities.map((d) => (
                    <li key={d.id} className="text-sm text-slate-700">
                      <span className="font-medium text-slate-900">{d.title}</span>
                      <div className="text-xs text-slate-500">{d.phase} · Due {d.dueDate} · {d.status}</div>
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Weekly Top Priorities</h3>
              <ul className="mt-3 space-y-2.5">
                {nextBestAction.weeklyPriorities.map((w) => (
                  <li key={w.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(w.moduleTarget)}
                      className="text-left text-sm font-medium text-blue-800 hover:underline cursor-pointer"
                    >
                      {w.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* USP 3: Career Readiness Analytics Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">Career Readiness Dimensions (0–100)</h2>
              <p className="text-xs text-slate-500">Verified assessment proof vs. self-reported profile estimates</p>
            </div>
            <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
              Verified {readiness.verifiedScore} · Estimated {readiness.estimatedScore}
            </div>
          </div>
          <div className="mt-4 h-72">
            <Bar
              data={categoryChartData}
              options={{
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                scales: { x: { min: 0, max: 100 } },
                plugins: { legend: { position: 'bottom' } },
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-slate-900">Readiness Score History</h2>
          <p className="text-xs text-slate-500">Tracks verified and overall progression across sessions</p>
          <div className="mt-4 h-56">
            <Line
              data={historyChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { min: 0, max: 100 } },
                plugins: { legend: { position: 'bottom' } },
              }}
            />
          </div>
          <div className="mt-4 border-t border-slate-200 pt-4 text-xs text-slate-600 space-y-1.5">
            <div>
              <span className="font-semibold text-emerald-700">Strengths: </span>
              {readiness.strengths.join(' · ')}
            </div>
            <div>
              <span className="font-semibold text-amber-700">Focus Areas: </span>
              {readiness.weaknesses.join(' · ')}
            </div>
          </div>
        </div>
      </section>

      {/* USP 1: Smart Skill Gap Detector + Before/After Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-blue-800">Smart Skill Gap Detector</p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
              Required Skills for {skillGaps.targetRole} ({skillGaps.readinessMatchPercent}% role match)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="text-sm font-semibold text-blue-800 hover:underline cursor-pointer"
          >
            Change Career Target
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="overflow-x-auto lg:col-span-7">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2 pr-3">Skill</th>
                  <th className="py-2 pr-3">Current</th>
                  <th className="py-2 pr-3">Target</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {skillGaps.gaps.map((g) => (
                  <tr key={g.skill} className="align-top">
                    <td className="py-3 pr-3">
                      <div className="font-medium text-slate-900">{g.skill}</div>
                      <div className="mt-0.5 text-xs text-slate-500">{g.whyItMatters}</div>
                    </td>
                    <td className="py-3 pr-3 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {g.currentLevel} {g.verified ? '· Verified' : '· Self'}
                    </td>
                    <td className="py-3 pr-3 text-xs font-medium text-slate-700 whitespace-nowrap">{g.targetLevel}</td>
                    <td className="py-3 pr-3 text-xs font-semibold whitespace-nowrap">
                      <span
                        className={
                          g.status === 'On Target'
                            ? 'text-emerald-700'
                            : g.status === 'Missing Skill'
                              ? 'text-red-700'
                              : 'text-amber-700'
                        }
                      >
                        {g.status}
                      </span>
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onNavigate('learn', g.recommendedTrackId)}
                        className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
                      >
                        Study Track
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5">
            <h3 className="text-sm font-semibold text-slate-900">Before vs. After Skill Progression</h3>
            <p className="text-xs text-slate-500">0 = Missing · 1 = Beginner · 2 = Intermediate · 3 = Advanced</p>
            <div className="mt-3 h-64">
              <Bar
                data={beforeAfterChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: { y: { min: 0, max: 3, ticks: { stepSize: 1 } } },
                  plugins: { legend: { position: 'bottom' } },
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Improvement Action Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Briefcase className="h-4 w-4 text-blue-800" />
          <span>Evidence-Based Improvement Recommendations</span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {readiness.improvementSuggestions.map((sug, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <div className="font-mono text-xs font-semibold text-blue-800">0{idx + 1}.</div>
              <p className="mt-1">{sug}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
