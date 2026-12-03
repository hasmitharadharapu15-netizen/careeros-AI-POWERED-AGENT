import React, { useEffect, useState } from 'react';
import { FolderGit2, Plus, Trash2, CheckSquare, Square, ExternalLink } from 'lucide-react';
import { apiFetch } from '../api';
import type { ProjectEntry, TwinPayload } from '../types';

interface ProjectTemplate {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  domain: string;
  targetRoles: string[];
  problemStatement: string;
  objectives: string[];
  techStack: string[];
  prerequisites: string[];
  conceptsBeforeStarting: string[];
  milestones: string[];
  expectedOutcome: string;
  readmeGuide: string;
}

interface ModuleBuildProps {
  twin: TwinPayload;
  onTwinUpdate: (updated: TwinPayload) => void;
}

export const ModuleBuild: React.FC<ModuleBuildProps> = ({ twin, onTwinUpdate }) => {
  const [catalog, setCatalog] = useState<ProjectTemplate[]>([]);
  const [tab, setTab] = useState<'my-projects' | 'catalog' | 'hackathon'>('my-projects');
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Custom form
  const [customTitle, setCustomTitle] = useState('');
  const [customLevel, setCustomLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [customDomain, setCustomDomain] = useState('Full-Stack Web');
  const [customProblem, setCustomProblem] = useState('');
  const [customStack, setCustomStack] = useState('');
  const [customGithub, setCustomGithub] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<{ catalog: ProjectTemplate[] }>('/api/projects/catalog')
      .then((res) => setCatalog(res.catalog))
      .catch(console.error);
  }, []);

  const startCatalogProject = async (tpl: ProjectTemplate) => {
    setError('');
    setSaving(true);
    try {
      const updated = await apiFetch<TwinPayload>('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: tpl.title,
          level: tpl.level,
          domain: tpl.domain,
          problem_statement: tpl.problemStatement,
          objectives: tpl.objectives,
          tech_stack: tpl.techStack,
          prerequisites: tpl.prerequisites,
          milestones: tpl.milestones,
          documentation_notes: tpl.readmeGuide,
        }),
      });
      onTwinUpdate(updated);
      setTab('my-projects');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const updated = await apiFetch<TwinPayload>('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: customTitle,
          level: customLevel,
          domain: customDomain,
          problem_statement: customProblem,
          tech_stack: customStack.split(',').map((s) => s.trim()).filter(Boolean),
          github_url: customGithub,
        }),
      });
      onTwinUpdate(updated);
      setShowCustomForm(false);
      setCustomTitle('');
      setCustomProblem('');
      setCustomStack('');
      setCustomGithub('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleMilestone = async (project: ProjectEntry, idx: number) => {
    const nextMilestones = project.milestones.map((m, i) => (i === idx ? { ...m, done: !m.done } : m));
    const updated = await apiFetch<TwinPayload>(`/api/projects/${project.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ milestones: nextMilestones }),
    });
    onTwinUpdate(updated);
  };

  const saveProjectDetails = async (project: ProjectEntry, github_url: string, documentation_notes: string, status: string) => {
    setError('');
    try {
      const updated = await apiFetch<TwinPayload>(`/api/projects/${project.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ github_url, documentation_notes, status }),
      });
      onTwinUpdate(updated);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const deleteProject = async (id: number) => {
    const updated = await apiFetch<TwinPayload>(`/api/projects/${id}`, { method: 'DELETE' });
    onTwinUpdate(updated);
  };

  const filteredCatalog = catalog.filter((c) => levelFilter === 'All' || c.level === levelFilter);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold text-blue-800">Module 04 · Build & Showcase (USP 5)</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Practical Project Lab & Portfolio Builder
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Build authentic, problem-driven projects matched to {twin.snapshot.profile.target_role}. Track milestones, verify prerequisites before coding, attach GitHub repositories, and receive structured documentation feedback.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <div className="flex gap-1 rounded-lg bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => setTab('my-projects')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  tab === 'my-projects' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                My Projects ({twin.snapshot.projects.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('catalog')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  tab === 'catalog' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Recommended Project Catalog
              </button>
              <button
                type="button"
                onClick={() => setTab('hackathon')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  tab === 'hackathon' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                GitHub & Hackathon Guide
              </button>
            </div>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="h-44 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            <img
              src="/src/assets/images/showcase_project_lab_1796311717507.jpg"
              alt="Engineering workstation showing software architecture diagram and hardware prototype"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}

      {tab === 'my-projects' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">Your Portfolio Builds</h2>
            <button
              type="button"
              onClick={() => setShowCustomForm(!showCustomForm)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-800 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Custom Project
            </button>
          </div>

          {showCustomForm && (
            <form onSubmit={handleCreateCustom} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-slate-900">New Custom Project</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Project Title"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={customLevel}
                  onChange={(e) => setCustomLevel(e.target.value as any)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <input
                  type="text"
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  placeholder="Domain (e.g. AI / Web / Systems)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={2}
                required
                value={customProblem}
                onChange={(e) => setCustomProblem(e.target.value)}
                placeholder="Problem Statement: Who has this problem and what measurable outcome does your build achieve?"
                className="w-full rounded-lg border border-slate-300 p-3 text-sm"
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={customStack}
                  onChange={(e) => setCustomStack(e.target.value)}
                  placeholder="Tech Stack (comma-separated, e.g. React, SQLite, Python)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  value={customGithub}
                  onChange={(e) => setCustomGithub(e.target.value)}
                  placeholder="GitHub Repo URL (https://github.com/...)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={saving} className="rounded-lg bg-blue-800 px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                  Save Project
                </button>
                <button type="button" onClick={() => setShowCustomForm(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  Cancel
                </button>
              </div>
            </form>
          )}

          {twin.snapshot.projects.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <FolderGit2 className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm text-slate-600">You have not added any projects yet. Pick a guided build from the Recommended Project Catalog or add your own.</p>
              <button
                type="button"
                onClick={() => setTab('catalog')}
                className="mt-4 rounded-lg bg-blue-800 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Browse Recommended Projects
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {twin.snapshot.projects.map((proj) => (
                <ProjectCard
                  key={proj.id}
                  project={proj}
                  onToggleMilestone={(idx) => toggleMilestone(proj, idx)}
                  onSaveDetails={(gh, doc, st) => saveProjectDetails(proj, gh, doc, st)}
                  onDelete={() => deleteProject(proj.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'catalog' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1 w-fit">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  levelFilter === lvl ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredCatalog.map((tpl) => {
              const recommendedForGoal = tpl.targetRoles.includes(twin.snapshot.profile.target_role);
              return (
                <div key={tpl.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-500">{tpl.level} · {tpl.domain}</span>
                      {recommendedForGoal && <span className="font-semibold text-blue-800">Matches Your Goal</span>}
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">{tpl.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{tpl.problemStatement}</p>

                    <div className="mt-3 text-xs">
                      <span className="font-semibold text-slate-800">Concepts to Learn First: </span>
                      <span className="text-slate-600">{tpl.conceptsBeforeStarting.join(' · ')}</span>
                    </div>
                    <div className="mt-2 text-xs">
                      <span className="font-semibold text-slate-800">Tech Stack: </span>
                      <span className="font-mono text-slate-700">{tpl.techStack.join(', ')}</span>
                    </div>
                    <div className="mt-3">
                      <div className="text-xs font-semibold text-slate-800">Milestones:</div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-slate-600">
                        {tpl.milestones.map((m) => <li key={m}>{m}</li>)}
                      </ul>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => startCatalogProject(tpl)}
                    disabled={saving}
                    className="mt-5 w-full rounded-lg bg-blue-800 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 cursor-pointer"
                  >
                    Start Guided Project Build
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'hackathon' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">GitHub README & Documentation Standard</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              <li><span className="font-semibold">1. Problem & User Impact:</span> Explain what friction exists and how your build solves it in 2 sentences.</li>
              <li><span className="font-semibold">2. Architecture & Data Flow:</span> List frontend, API routes, database tables, and validation checks.</li>
              <li><span className="font-semibold">3. Reproducible Setup:</span> Exact commands (`npm install`, `.env.example`, `npm run dev`) with zero committed secrets.</li>
              <li><span className="font-semibold">4. Verified Tests:</span> Show unit tests or endpoint checks proving edge cases work.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">Hackathon & Team Collaboration Playbook</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              <li><span className="font-semibold">Scope Ruthlessly (First 2 Hours):</span> Agree on one core working end-to-end flow before adding bonus features.</li>
              <li><span className="font-semibold">Clean Ownership Split:</span> Assign clear interfaces (API JSON contract) between frontend, backend, and demo pitch owners.</li>
              <li><span className="font-semibold">Feature Branches:</span> Push working code to feature branches and merge cleanly every 4–6 hours.</li>
              <li><span className="font-semibold">3-Minute Demo Formula:</span> Problem (20s) → Live Working Demo (90s) → Architecture & Challenges (50s).</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

const ProjectCard: React.FC<{
  project: ProjectEntry;
  onToggleMilestone: (idx: number) => void;
  onSaveDetails: (githubUrl: string, docNotes: string, status: string) => void;
  onDelete: () => void;
}> = ({ project, onToggleMilestone, onSaveDetails, onDelete }) => {
  const [gh, setGh] = useState(project.github_url);
  const [docs, setDocs] = useState(project.documentation_notes);
  const [status, setStatus] = useState(project.status);
  const doneCount = project.milestones.filter((m) => m.done).length;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-blue-800">{project.level}</span>
            <span>·</span>
            <span>{project.domain}</span>
            <span>·</span>
            <span className="font-mono">{doneCount}/{project.milestones.length} milestones</span>
            <span>·</span>
            <span className={project.status === 'completed' ? 'font-semibold text-emerald-700' : 'font-semibold text-amber-700'}>
              {project.status === 'completed' ? 'Completed' : 'In Progress'}
            </span>
          </div>
          <h3 className="mt-1 font-display text-lg font-bold text-slate-900">{project.title}</h3>
          <p className="mt-1 text-sm text-slate-600">{project.problem_statement}</p>
        </div>

        <div className="flex items-center gap-2">
          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Repo <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete project"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="text-xs font-semibold text-slate-800">Implementation Milestones</div>
          <div className="mt-2 space-y-2">
            {project.milestones.map((m, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onToggleMilestone(idx)}
                className="flex w-full items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-left text-xs text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                {m.done ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                )}
                <span className={m.done ? 'line-through text-slate-500' : ''}>{m.title}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 lg:col-span-6">
          <div>
            <label className="block text-xs font-semibold text-slate-700">GitHub Repository URL</label>
            <input
              type="url"
              value={gh}
              onChange={(e) => setGh(e.target.value)}
              placeholder="https://github.com/username/project"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Documentation & Architecture Notes</label>
            <textarea
              rows={2}
              value={docs}
              onChange={(e) => setDocs(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="planned">Planned</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <button
              type="button"
              onClick={() => onSaveDetails(gh, docs, status)}
              className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              Save & Re-Evaluate
            </button>
          </div>

          {project.evaluation_feedback && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-950">
              <span className="font-semibold">Evaluation Feedback: </span>
              {project.evaluation_feedback}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
