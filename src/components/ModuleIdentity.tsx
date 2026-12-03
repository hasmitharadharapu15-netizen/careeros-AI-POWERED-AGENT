import React, { useState } from 'react';
import { CheckCircle2, Download, FileText, Sparkles, UserCheck, Globe } from 'lucide-react';
import { apiFetch } from '../api';
import type { TwinPayload } from '../types';

interface ModuleIdentityProps {
  twin: TwinPayload;
  onTwinUpdate: (updated: TwinPayload) => void;
  defaultTab?: 'profile' | 'resume' | 'ats-portfolio';
}

export const ModuleIdentity: React.FC<ModuleIdentityProps> = ({ twin, onTwinUpdate, defaultTab = 'resume' }) => {
  const [tab, setTab] = useState<'profile' | 'resume' | 'ats-portfolio'>(defaultTab);
  const p = twin.snapshot.profile;
  const r = twin.snapshot.resume;

  // Profile Editor state
  const [fullName, setFullName] = useState(p.full_name);
  const [college, setCollege] = useState(p.college);
  const [degree, setDegree] = useState(p.degree);
  const [branch, setBranch] = useState(p.branch);
  const [academicYear, setAcademicYear] = useState(p.academic_year);
  const [targetRole, setTargetRole] = useState(p.target_role);
  const [dailyHours, setDailyHours] = useState(p.daily_hours);
  const [linkedinUrl, setLinkedinUrl] = useState(p.linkedin_url);
  const [githubUrl, setGithubUrl] = useState(p.github_url);
  const [portfolioBio, setPortfolioBio] = useState(p.portfolio_bio);
  const [softSkillsText, setSoftSkillsText] = useState(p.soft_skills.join(', '));
  const [achievementsText, setAchievementsText] = useState(p.achievements.join('\n'));
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [skills, setSkills] = useState(p.technical_skills);
  const [newCertTitle, setNewCertTitle] = useState('');
  const [newCertIssuer, setNewCertIssuer] = useState('');
  const [newCertYear, setNewCertYear] = useState('2026');
  const [certs, setCerts] = useState(p.certifications);

  // Resume Editor state
  const [templateStyle, setTemplateStyle] = useState<'modern' | 'academic' | 'minimal'>(r?.template_style || 'modern');
  const [summary, setSummary] = useState(r?.summary || '');
  const [coverLetter, setCoverLetter] = useState(r?.cover_letter || '');
  const [atsDemoFlag, setAtsDemoFlag] = useState(false);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setError('');
    try {
      const updated = await apiFetch<TwinPayload>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          ...p,
          full_name: fullName,
          college,
          degree,
          branch,
          academic_year: academicYear,
          target_role: targetRole,
          daily_hours: dailyHours,
          linkedin_url: linkedinUrl,
          github_url: githubUrl,
          portfolio_bio: portfolioBio,
          technical_skills: skills,
          soft_skills: softSkillsText.split(',').map((s) => s.trim()).filter(Boolean),
          achievements: achievementsText.split('\n').map((s) => s.trim()).filter(Boolean),
          certifications: certs,
        }),
      });
      onTwinUpdate(updated);
      setMsg('Connected Student Profile saved! Changes updated across Resume, Skill Gap Detector, and Roadmap.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    if (!skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setSkills([...skills, { name: trimmed, level: newSkillLevel, verified: false, source: 'Profile Entry' }]);
    }
    setNewSkillName('');
  };

  const addCert = () => {
    if (!newCertTitle.trim()) return;
    setCerts([...certs, { title: newCertTitle.trim(), issuer: newCertIssuer.trim() || 'Self-Reported', year: newCertYear.trim() }]);
    setNewCertTitle('');
    setNewCertIssuer('');
  };

  const handleSaveResume = async () => {
    setSaving(true);
    setMsg('');
    setError('');
    try {
      const updated = await apiFetch<TwinPayload>('/api/resume', {
        method: 'PUT',
        body: JSON.stringify({
          template_style: templateStyle,
          summary,
          target_role: p.target_role,
          cover_letter: coverLetter,
        }),
      });
      onTwinUpdate(updated);
      setMsg('Resume format, summary, and cover letter saved.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAtsReview = async () => {
    setSaving(true);
    setMsg('');
    setError('');
    try {
      await handleSaveResume();
      const data = await apiFetch<{ review: { atsScore: number; feedback: string[]; improvedSummary: string; isDemoFallback: boolean } } & TwinPayload>(
        '/api/resume/ats-review',
        { method: 'POST', body: JSON.stringify({}) }
      );
      onTwinUpdate(data);
      setAtsDemoFlag(data.review.isDemoFallback);
      if (!summary.trim() && data.review.improvedSummary) {
        setSummary(data.review.improvedSummary);
      }
      setMsg(`ATS Review Complete: ${data.review.atsScore}/100 (${data.review.isDemoFallback ? 'Demo Rubric Mode' : 'Live Gemini AI'}).`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleExportTextResume = () => {
    const lines = [
      p.full_name.toUpperCase(),
      `${p.degree} ${p.branch} (${p.academic_year}) | ${p.college}`,
      `Email: ${twin.snapshot.user.email} | GitHub: ${p.github_url || 'N/A'} | LinkedIn: ${p.linkedin_url || 'N/A'}`,
      '',
      `TARGET ROLE: ${p.target_role}`,
      'SUMMARY',
      summary || p.portfolio_bio || 'Motivated student building practical engineering projects.',
      '',
      'TECHNICAL SKILLS',
      skills.map((s) => `${s.name} (${s.level}${s.verified ? ' - Verified' : ''})`).join(', '),
      '',
      'PROJECTS',
      ...twin.snapshot.projects.map(
        (proj) => `- ${proj.title} [${proj.tech_stack.join(', ')}]: ${proj.problem_statement}${proj.github_url ? ` (${proj.github_url})` : ''}`
      ),
      '',
      'CERTIFICATIONS & ACHIEVEMENTS',
      ...certs.map((c) => `- ${c.title} — ${c.issuer} (${c.year})`),
      ...p.achievements.map((a) => `- ${a}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${p.full_name.replace(/\s+/g, '_')}_Resume.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-blue-800">Module 06 · Professional Identity (USP 4)</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Connected Profile, Resume Builder & Portfolio
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Zero duplicate entry: every resume template and portfolio showcase draws strictly from your verified profile and projects.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === 'profile' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Student Profile
          </button>
          <button
            type="button"
            onClick={() => setTab('resume')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === 'resume' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Resume Builder
          </button>
          <button
            type="button"
            onClick={() => setTab('ats-portfolio')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === 'ats-portfolio' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            ATS, Cover Letter & Portfolio
          </button>
        </div>
      </div>

      {msg && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">{msg}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">{error}</div>}

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 pb-5">
            <img
              src={p.avatar_url || '/src/assets/images/avatar_student_default_1796311716880.jpg'}
              alt={`${p.full_name} portrait`}
              referrerPolicy="no-referrer"
              className="h-16 w-16 rounded-full border border-slate-200 object-cover"
            />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">{fullName}</h2>
              <p className="text-xs text-slate-500">{twin.snapshot.user.email} · {academicYear} · {targetRole}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Full Name</label>
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">College / School</label>
              <input type="text" value={college} onChange={(e) => setCollege(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Degree</label>
              <input type="text" value={degree} onChange={(e) => setDegree(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Branch / Stream</label>
              <input type="text" value={branch} onChange={(e) => setBranch(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Academic Year</label>
              <select value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="School / Beginner">School / Beginner</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="Final Year">Final Year</option>
                <option value="Fresher / Graduate">Fresher / Graduate</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Daily Learning Hours</label>
              <input type="number" step={0.5} min={0.5} max={12} value={dailyHours} onChange={(e) => setDailyHours(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Target Role</label>
              <select value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="Undecided (Exploring)">Undecided (Exploring)</option>
                <option value="Full-Stack Software Engineer">Full-Stack Software Engineer</option>
                <option value="AI & Machine Learning Engineer">AI & Machine Learning Engineer</option>
                <option value="Data Scientist & Analyst">Data Scientist & Analyst</option>
                <option value="Cybersecurity & AppSec Engineer">Cybersecurity & AppSec Engineer</option>
                <option value="Cloud & DevOps Engineer">Cloud & DevOps Engineer</option>
                <option value="Core Systems & Embedded Engineer">Core Systems & Embedded Engineer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">LinkedIn URL</label>
              <input type="url" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/..." className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">GitHub URL</label>
              <input type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/..." className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Portfolio Bio</label>
            <textarea rows={2} value={portfolioBio} onChange={(e) => setPortfolioBio(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm" />
          </div>

          {/* Technical Skills */}
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-sm font-bold text-slate-900">Technical & Programming Skills</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {skills.map((s, idx) => (
                <div key={idx} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
                  <span className="font-semibold text-slate-900">{s.name}</span>
                  <span className="text-slate-500">· {s.level}</span>
                  {s.verified && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />}
                  <button
                    type="button"
                    onClick={() => setSkills(skills.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                type="text"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                placeholder="Add skill (e.g. Docker, TypeScript)"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <select value={newSkillLevel} onChange={(e) => setNewSkillLevel(e.target.value as any)} className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs">
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <button type="button" onClick={addSkill} className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer">
                Add Skill
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Soft Skills (comma-separated)</label>
              <input type="text" value={softSkillsText} onChange={(e) => setSoftSkillsText(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Achievements / Hackathons (one per line)</label>
              <textarea rows={2} value={achievementsText} onChange={(e) => setAchievementsText(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm" />
            </div>
          </div>

          {/* Certifications */}
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-sm font-bold text-slate-900">Certifications</h3>
            <ul className="mt-2 space-y-1 text-xs text-slate-700">
              {certs.map((c, idx) => (
                <li key={idx} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 border border-slate-200">
                  <span>{c.title} — {c.issuer} ({c.year})</span>
                  <button type="button" onClick={() => setCerts(certs.filter((_, i) => i !== idx))} className="text-red-600 cursor-pointer">Remove</button>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <input type="text" value={newCertTitle} onChange={(e) => setNewCertTitle(e.target.value)} placeholder="Certification title" className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs" />
              <input type="text" value={newCertIssuer} onChange={(e) => setNewCertIssuer(e.target.value)} placeholder="Issuer (e.g. NPTEL, AWS)" className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs" />
              <input type="text" value={newCertYear} onChange={(e) => setNewCertYear(e.target.value)} placeholder="Year" className="w-20 rounded-lg border border-slate-300 px-3 py-1.5 text-xs" />
              <button type="button" onClick={addCert} className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer">
                Add Certification
              </button>
            </div>
          </div>

          <button type="submit" disabled={saving} className="rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 cursor-pointer">
            {saving ? 'Saving Profile...' : 'Save Connected Profile'}
          </button>
        </form>
      )}

      {tab === 'resume' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-slate-900">Resume Controls</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Template Format</label>
              <div className="mt-1.5 flex gap-2">
                {(['modern', 'academic', 'minimal'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setTemplateStyle(style)}
                    className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold capitalize cursor-pointer ${
                      templateStyle === style ? 'border-blue-800 bg-blue-50 text-blue-900' : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Professional Summary (Real Profile Grounded)</label>
              <textarea
                rows={4}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Write a concise 2-3 sentence summary reflecting your real degree, verified skills, and projects..."
                className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleSaveResume} disabled={saving} className="rounded-lg bg-blue-800 px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                Save Resume Draft
              </button>
              <button type="button" onClick={handleAtsReview} disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg border border-blue-800 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-900 cursor-pointer">
                <Sparkles className="h-3.5 w-3.5" />
                Run ATS Review
              </button>
              <button type="button" onClick={handleExportTextResume} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                <Download className="h-3.5 w-3.5" />
                Export .TXT
              </button>
            </div>
          </div>

          {/* Live Multi-Format Resume Preview */}
          <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs lg:col-span-7">
            <div className={templateStyle === 'academic' ? 'font-serif' : 'font-sans'}>
              <div className={`border-b pb-4 ${templateStyle === 'modern' ? 'border-blue-800' : 'border-slate-300'}`}>
                <h2 className="text-2xl font-bold text-slate-900">{p.full_name}</h2>
                <div className="mt-1 text-xs text-slate-600">
                  {p.degree} {p.branch} ({p.academic_year}) · {p.college || 'University'}
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {twin.snapshot.user.email}
                  {p.github_url ? ` · ${p.github_url}` : ''}
                  {p.linkedin_url ? ` · ${p.linkedin_url}` : ''}
                </div>
              </div>

              <div className="mt-4 space-y-4 text-xs text-slate-800">
                <div>
                  <div className="font-bold uppercase tracking-wide text-slate-500">Summary — {p.target_role}</div>
                  <p className="mt-1 leading-relaxed text-slate-700">{summary || p.portfolio_bio || 'Add a concise professional summary on the left.'}</p>
                </div>

                <div>
                  <div className="font-bold uppercase tracking-wide text-slate-500">Technical & Verified Skills</div>
                  <p className="mt-1 text-slate-700">
                    {p.technical_skills.length
                      ? p.technical_skills.map((s) => `${s.name} (${s.level}${s.verified ? ', Verified' : ''})`).join(' · ')
                      : 'Add skills in Connected Student Profile'}
                  </p>
                </div>

                <div>
                  <div className="font-bold uppercase tracking-wide text-slate-500">Projects</div>
                  {twin.snapshot.projects.length === 0 ? (
                    <p className="mt-1 text-slate-500">No projects recorded yet. Build one in Build & Showcase.</p>
                  ) : (
                    <ul className="mt-1.5 space-y-2">
                      {twin.snapshot.projects.map((proj) => (
                        <li key={proj.id}>
                          <div className="font-semibold text-slate-900">
                            {proj.title} <span className="font-normal text-slate-500">({proj.tech_stack.join(', ')})</span>
                          </div>
                          <div className="text-slate-600">{proj.problem_statement}</div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {(p.certifications.length > 0 || p.achievements.length > 0) && (
                  <div>
                    <div className="font-bold uppercase tracking-wide text-slate-500">Certifications & Achievements</div>
                    <ul className="mt-1 list-disc pl-4 space-y-0.5 text-slate-700">
                      {p.certifications.map((c, i) => (
                        <li key={`c-${i}`}>{c.title} — {c.issuer} ({c.year})</li>
                      ))}
                      {p.achievements.map((a, i) => (
                        <li key={`a-${i}`}>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'ats-portfolio' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-800" />
                <h2 className="font-display text-lg font-bold text-slate-900">ATS Resume Score & Feedback</h2>
              </div>
              <span className="font-mono text-xl font-bold text-blue-800">{r?.ats_score ?? 0}/100</span>
            </div>
            {atsDemoFlag && (
              <p className="text-xs text-amber-800">Demo Rubric Evaluation (Live Gemini AI key unavailable).</p>
            )}
            <ul className="space-y-2 text-xs text-slate-700">
              {(r?.ats_feedback || []).map((fb, i) => (
                <li key={i} className="rounded-lg border border-slate-200 bg-slate-50 p-3">{fb}</li>
              ))}
            </ul>
            <button type="button" onClick={handleAtsReview} disabled={saving} className="rounded-lg bg-blue-800 px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Re-Run ATS Evaluation
            </button>

            <div className="border-t border-slate-200 pt-4">
              <h3 className="font-display text-base font-bold text-slate-900">Cover Letter Builder</h3>
              <textarea
                rows={6}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Draft your role-specific cover letter grounded in your actual projects..."
                className="mt-2 w-full rounded-lg border border-slate-300 p-3 text-xs"
              />
              <button type="button" onClick={handleSaveResume} className="mt-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                Save Cover Letter
              </button>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-blue-800" />
                <h2 className="font-display text-lg font-bold text-slate-900">Personal Portfolio Preview</h2>
              </div>
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-3">
                  <img
                    src={p.avatar_url || '/src/assets/images/avatar_student_default_1796311716880.jpg'}
                    alt={p.full_name}
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-display text-base font-bold text-slate-900">{p.full_name}</div>
                    <div className="text-xs text-slate-600">{p.target_role} · {p.college}</div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-700">{p.portfolio_bio || 'Add your bio in Connected Student Profile.'}</p>
                <div className="mt-4 space-y-2">
                  <div className="text-xs font-semibold text-slate-800">Featured Builds ({twin.snapshot.projects.length}):</div>
                  {twin.snapshot.projects.map((proj) => (
                    <div key={proj.id} className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                      <div className="font-semibold text-slate-900">{proj.title}</div>
                      <div className="text-slate-600">{proj.tech_stack.join(' · ')}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-blue-800" />
                <h2 className="font-display text-base font-bold text-slate-900">LinkedIn & GitHub Improvement Checklist</h2>
              </div>
              <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
                <li>Headline format: `[Academic Year] [Branch] Student | Building [Core Stack] | Targeting [Target Role]`.</li>
                <li>Pin your top 3 GitHub repositories with clear problem statements, architecture notes, and setup commands.</li>
                <li>Link verified project outcomes rather than listing unverified buzzwords.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
