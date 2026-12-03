import React, { useEffect, useState } from 'react';
import { Compass, CheckCircle2, ArrowRight, Scale } from 'lucide-react';
import { apiFetch } from '../api';
import type { ModuleId, TwinPayload } from '../types';

interface ModuleDiscoverProps {
  twin: TwinPayload;
  onTwinUpdate: (updated: TwinPayload) => void;
  onNavigate: (module: ModuleId) => void;
}

interface CatalogData {
  careerPaths: Array<{
    id: string;
    title: string;
    difficulty: string;
    summary: string;
    dayInLife: string;
    jobRoles: string[];
    futureOutlook: string;
    nonCoderEntry: string;
    requiredSkills: Array<{ skill: string; targetLevel: string; whyItMatters: string }>;
  }>;
  earlyStageGuide: Array<{
    stage: string;
    focus: string;
    learnNow: string[];
    avoidWastingTimeOn: string[];
  }>;
  fieldComparisons: Array<{
    pair: string;
    summary: string;
    rows: Array<{ dimension: string; a: string; b: string; c: string }>;
  }>;
}

export const ModuleDiscover: React.FC<ModuleDiscoverProps> = ({ twin, onTwinUpdate, onNavigate }) => {
  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [activeTab, setActiveTab] = useState<'assessment' | 'explore' | 'early-guidance'>('assessment');
  const [compareIds, setCompareIds] = useState<string[]>(['swe-fullstack', 'ai-ml-engineer']);

  // Assessment state
  const [interests, setInterests] = useState({
    buildingApps: 4,
    aiMath: 3,
    dataAnalysis: 3,
    securityNetworks: 2,
    cloudInfra: 3,
    lowLevelSystems: 2,
  });
  const [strengths, setStrengths] = useState<string[]>(['Structured logical thinking', 'Consistent self-learning']);
  const [weaknesses, setWeaknesses] = useState<string[]>(['Timed coding speed', 'Database design']);
  const [workStyle, setWorkStyle] = useState('Collaborative product teams');
  const [problemType, setProblemType] = useState('Building end-to-end applications');
  const [aptitudeAnswers, setAptitudeAnswers] = useState<number[]>([1, 2, 1]);
  const [techAnswers, setTechAnswers] = useState<number[]>([1, 2, 0]);
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState('');

  useEffect(() => {
    apiFetch<CatalogData>('/api/discover/catalog').then(setCatalog).catch(console.error);
  }, []);

  const handleAssessmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResultMsg('');
    try {
      const data = await apiFetch<{ assessment: any } & TwinPayload>('/api/discover/assess', {
        method: 'POST',
        body: JSON.stringify({
          interests,
          strengths,
          weaknesses,
          workPreferences: { workStyle, problemType },
          aptitudeAnswers,
          techAnswers,
        }),
      });
      onTwinUpdate(data);
      setResultMsg(`Assessment saved! Top recommended role: ${data.assessment.selectedGoal} (Aptitude: ${data.assessment.aptitudeScore}%, Tech Baseline: ${data.assessment.techBaselineScore}%).`);
    } catch (err: any) {
      setResultMsg(err.message || 'Could not save assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectGoal = async (roleTitle: string) => {
    const profile = twin.snapshot.profile;
    try {
      const updated = await apiFetch<TwinPayload>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          ...profile,
          target_role: roleTitle,
          career_goal_clarity: 'Focused',
        }),
      });
      onTwinUpdate(updated);
      setResultMsg(`Career goal updated to "${roleTitle}". Visit Roadmap to regenerate your tasks.`);
    } catch (err: any) {
      setResultMsg(err.message);
    }
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : [prev[1], prev[2], id]
    );
  };

  const comparedPaths = catalog?.careerPaths.filter((p) => compareIds.includes(p.id)) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-blue-800">Module 01 · Discover & Early Guidance</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">Career Discovery & Path Explorer</h1>
          <p className="mt-1 text-sm text-slate-600">
            Current Target: <span className="font-semibold text-slate-900">{twin.snapshot.profile.target_role}</span> · Compare paths anytime without losing progress.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('assessment')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              activeTab === 'assessment' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Career Assessment
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              activeTab === 'explore' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Explore & Compare Paths
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('early-guidance')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              activeTab === 'early-guidance' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Early Stage Guide
          </button>
        </div>
      </div>

      {resultMsg && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <span>{resultMsg}</span>
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="inline-flex items-center gap-1 font-semibold text-emerald-900 underline cursor-pointer"
          >
            Generate Roadmap <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {activeTab === 'assessment' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form onSubmit={handleAssessmentSubmit} className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">1. Interest & Curiosity Ratings (1–5)</h2>
              <p className="text-xs text-slate-500">Rate how genuinely curious you are about each kind of work.</p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { key: 'buildingApps', label: 'Building Web & Mobile Apps' },
                  { key: 'aiMath', label: 'AI, Machine Learning & Math' },
                  { key: 'dataAnalysis', label: 'Data Analysis & Insights' },
                  { key: 'securityNetworks', label: 'Cybersecurity & Ethical Defense' },
                  { key: 'cloudInfra', label: 'Cloud Servers & Automation' },
                  { key: 'lowLevelSystems', label: 'Low-Level C/C++ & Hardware' },
                ].map((item) => (
                  <label key={item.key} className="block rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <span>{item.label}</span>
                      <span className="font-mono font-bold text-blue-800">{(interests as any)[item.key]}/5</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={(interests as any)[item.key]}
                      onChange={(e) => setInterests({ ...interests, [item.key]: Number(e.target.value) })}
                      className="mt-2 w-full accent-blue-800"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5">
              <h2 className="font-display text-lg font-bold text-slate-900">2. Strengths, Growth Areas & Work Style</h2>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Preferred Work Style</label>
                  <select
                    value={workStyle}
                    onChange={(e) => setWorkStyle(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option>Collaborative product teams</option>
                    <option>Deep independent research & modeling</option>
                    <option>Fast-paced startup prototyping</option>
                    <option>Structured infrastructure & operations</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Problem Preference</label>
                  <select
                    value={problemType}
                    onChange={(e) => setProblemType(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option>Building end-to-end applications</option>
                    <option>Finding insights in messy data</option>
                    <option>Defending systems & finding flaws</option>
                    <option>Optimizing speed & system memory</option>
                  </select>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Self-Identified Strengths (comma-separated)</label>
                  <input
                    type="text"
                    value={strengths.join(', ')}
                    onChange={(e) => setStrengths(e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Current Weaknesses (comma-separated)</label>
                  <input
                    type="text"
                    value={weaknesses.join(', ')}
                    onChange={(e) => setWeaknesses(e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">3. Quick Aptitude & Tech Baseline Check</h2>
              <div className="space-y-3 text-sm">
                <div className="rounded-lg border border-slate-200 p-3">
                  <div className="font-medium text-slate-900">Aptitude Q1: A task takes A 10 days and B 15 days. Together they finish in:</div>
                  <div className="mt-2 flex flex-wrap gap-3">
                    {['5 days', '6 days', '8 days', '12.5 days'].map((opt, idx) => (
                      <label key={opt} className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                        <input type="radio" name="apt0" checked={aptitudeAnswers[0] === idx} onChange={() => setAptitudeAnswers([idx, aptitudeAnswers[1], aptitudeAnswers[2]])} />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 p-3">
                  <div className="font-medium text-slate-900">Aptitude Q2: Next in series 2, 6, 12, 20, 30, ?:</div>
                  <div className="mt-2 flex flex-wrap gap-3">
                    {['38', '40', '42', '44'].map((opt, idx) => (
                      <label key={opt} className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                        <input type="radio" name="apt1" checked={aptitudeAnswers[1] === idx} onChange={() => setAptitudeAnswers([aptitudeAnswers[0], idx, aptitudeAnswers[2]])} />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 p-3">
                  <div className="font-medium text-slate-900">Tech Baseline Q1: Which data structure gives O(1) average key-value lookup?</div>
                  <div className="mt-2 flex flex-wrap gap-3">
                    {['Linked List', 'Hash Map / Dictionary', 'Bubble Sort', 'Stack'].map((opt, idx) => (
                      <label key={opt} className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                        <input type="radio" name="tech0" checked={techAnswers[0] === idx} onChange={() => setTechAnswers([idx, techAnswers[1], techAnswers[2]])} />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 cursor-pointer"
            >
              {submitting ? 'Analyzing Profile...' : 'Compute Recommended Career Paths'}
            </button>
          </form>

          {/* Latest Recommended Paths Panel */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-800">
                <Compass className="h-4 w-4" />
                <span>Recommended Career Paths</span>
              </div>
              {twin.snapshot.latestAssessment ? (
                <div className="mt-4 space-y-3">
                  <div className="text-xs text-slate-500">
                    Aptitude Baseline: <span className="font-mono font-semibold text-slate-900">{twin.snapshot.latestAssessment.aptitude_score}%</span> · Tech Baseline: <span className="font-mono font-semibold text-slate-900">{twin.snapshot.latestAssessment.tech_baseline_score}%</span>
                  </div>
                  {twin.snapshot.latestAssessment.recommended_paths.map((rec) => {
                    const isCurrent = twin.snapshot.profile.target_role === rec.role;
                    return (
                      <div key={rec.role} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-base font-semibold text-slate-900">{rec.role}</h3>
                          <span className="font-mono text-xs font-bold text-blue-800">{rec.match}% Match</span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{rec.reason}</p>
                        <div className="mt-3">
                          {isCurrent ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Active Career Goal
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSelectGoal(rec.role)}
                              className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
                            >
                              Switch Career Goal to This Path
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-600">
                  Submit the assessment on the left to receive ranked career recommendations matched to your strengths, interests, and aptitude.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'explore' && catalog && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-blue-800" />
                <h2 className="font-display text-lg font-bold text-slate-900">Side-by-Side Career Path Comparison</h2>
              </div>
              <span className="text-xs text-slate-500">Select 2–3 paths below to compare</span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {catalog.careerPaths.map((p) => {
                const selected = compareIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleCompare(p.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      selected ? 'border-blue-800 bg-blue-50 text-blue-900' : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {p.title}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {comparedPaths.map((p) => (
                <div key={p.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <div>
                    <div className="text-xs font-medium text-slate-500">Difficulty: {p.difficulty}</div>
                    <h3 className="mt-1 font-display text-lg font-bold text-slate-900">{p.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{p.summary}</p>
                    <div className="mt-3 text-xs">
                      <div className="font-semibold text-slate-800">Possible Roles:</div>
                      <div className="text-slate-600">{p.jobRoles.join(' · ')}</div>
                    </div>
                    <div className="mt-3 text-xs">
                      <div className="font-semibold text-slate-800">Core Skills Required:</div>
                      <div className="text-slate-600">{p.requiredSkills.map((s) => `${s.skill} (${s.targetLevel})`).join(', ')}</div>
                    </div>
                    <div className="mt-3 text-xs">
                      <div className="font-semibold text-slate-800">Beginner / Non-Coder Entry:</div>
                      <div className="text-slate-600">{p.nonCoderEntry}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectGoal(p.title)}
                    className={`mt-4 w-full rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${
                      twin.snapshot.profile.target_role === p.title
                        ? 'bg-emerald-700 text-white'
                        : 'bg-blue-800 text-white hover:bg-blue-900'
                    }`}
                  >
                    {twin.snapshot.profile.target_role === p.title ? 'Active Goal' : 'Set as Target Goal'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'early-guidance' && catalog && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-xs font-semibold text-blue-800">USP 6 · Early Career Guidance</p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
              What to Learn in Each Academic Year (and What to Avoid)
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {catalog.earlyStageGuide.map((item) => (
                <div key={item.stage} className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <h3 className="font-display text-base font-bold text-slate-900">{item.stage}</h3>
                  <p className="mt-1 text-xs font-medium text-blue-800">{item.focus}</p>
                  <div className="mt-3">
                    <div className="text-xs font-semibold text-emerald-800">Focus Now:</div>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-700">
                      {item.learnNow.map((l) => <li key={l}>{l}</li>)}
                    </ul>
                  </div>
                  <div className="mt-3">
                    <div className="text-xs font-semibold text-amber-800">Avoid Wasting Time On:</div>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-600">
                      {item.avoidWastingTimeOn.map((a) => <li key={a}>{a}</li>)}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-xl font-bold text-slate-900">How Related Tech Fields Actually Differ</h2>
            <div className="mt-5 space-y-6">
              {catalog.fieldComparisons.map((comp) => (
                <div key={comp.pair} className="overflow-x-auto">
                  <h3 className="font-display text-base font-bold text-slate-900">{comp.pair}</h3>
                  <p className="mt-1 text-xs text-slate-600">{comp.summary}</p>
                  <table className="mt-3 w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3">Dimension</th>
                        <th className="py-2 pr-3">Field A</th>
                        <th className="py-2 pr-3">Field B</th>
                        <th className="py-2">Field C</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {comp.rows.map((r) => (
                        <tr key={r.dimension}>
                          <td className="py-2.5 pr-3 font-semibold text-slate-900">{r.dimension}</td>
                          <td className="py-2.5 pr-3">{r.a}</td>
                          <td className="py-2.5 pr-3">{r.b}</td>
                          <td className="py-2.5">{r.c}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
