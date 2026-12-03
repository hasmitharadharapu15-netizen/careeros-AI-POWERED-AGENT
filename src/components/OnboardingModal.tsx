import React, { useState } from 'react';
import { apiFetch } from '../api';
import type { TwinPayload } from '../types';

interface OnboardingModalProps {
  twin: TwinPayload;
  onComplete: (updated: TwinPayload) => void;
  onSkipToDiscover: () => void;
}

const STARTER_SKILLS = [
  'Python',
  'C Programming',
  'C++',
  'Java',
  'HTML/CSS/JavaScript',
  'SQL & Databases',
  'Data Structures & Algorithms',
  'Git & GitHub',
  'Communication',
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ twin, onComplete, onSkipToDiscover }) => {
  const profile = twin.snapshot.profile;
  const [college, setCollege] = useState(profile.college || '');
  const [degree, setDegree] = useState(profile.degree || 'B.Tech');
  const [branch, setBranch] = useState(profile.branch || '');
  const [academicYear, setAcademicYear] = useState(profile.academic_year || '1st Year');
  const [experienceLevel, setExperienceLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(profile.experience_level || 'Beginner');
  const [dailyHours, setDailyHours] = useState(profile.daily_hours || 2);
  const [targetRole, setTargetRole] = useState(profile.target_role || 'Undecided (Exploring)');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    profile.technical_skills.map((s) => s.name)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) => (prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const updated = await apiFetch<TwinPayload>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          ...profile,
          college,
          degree,
          branch,
          academic_year: academicYear,
          experience_level: experienceLevel,
          daily_hours: dailyHours,
          target_role: targetRole,
          career_goal_clarity: targetRole.includes('Undecided') ? 'Exploring' : 'Focused',
          technical_skills: selectedSkills.map((name) => ({
            name,
            level: experienceLevel === 'Beginner' ? 'Beginner' : 'Intermediate',
            verified: false,
            source: 'Onboarding Self-Report',
          })),
        }),
      });
      onComplete(updated);
      if (targetRole.includes('Undecided')) {
        onSkipToDiscover();
      }
    } catch (err: any) {
      setError(err.message || 'Could not save onboarding profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl">
        <p className="text-xs font-semibold text-blue-800">Student Digital Twin Setup</p>
        <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
          Welcome, {profile.full_name}. Let’s calibrate your starting baseline.
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          This single connected profile powers your Roadmap, Skill Gap Detector, Resume Builder, and AI Mentor. Beginners with zero programming experience are fully supported.
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">School / College Name</label>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                placeholder="e.g. State Engineering College"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Degree / Program</label>
              <input
                type="text"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                placeholder="e.g. B.Tech / B.Sc / High School"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Branch / Stream</label>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="e.g. CSE / ECE / Science / Commerce"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Academic Stage</label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              >
                <option value="School / Beginner">School / Beginner</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="Final Year">Final Year</option>
                <option value="Fresher / Graduate">Fresher / Graduate</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Coding Level</label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as any)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              >
                <option value="Beginner">Beginner (No/Little Code)</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Daily Study Hours</label>
              <input
                type="number"
                min={0.5}
                max={12}
                step={0.5}
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Career Target</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              >
                <option value="Undecided (Exploring)">Undecided — Help Me Choose</option>
                <option value="Full-Stack Software Engineer">Full-Stack Software Engineer</option>
                <option value="AI & Machine Learning Engineer">AI & Machine Learning Engineer</option>
                <option value="Data Scientist & Analyst">Data Scientist & Analyst</option>
                <option value="Cybersecurity & AppSec Engineer">Cybersecurity & AppSec Engineer</option>
                <option value="Cloud & DevOps Engineer">Cloud & DevOps Engineer</option>
                <option value="Core Systems & Embedded Engineer">Core Systems & Embedded Engineer</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Current Familiar Skills (Optional — leave empty if starting from zero)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {STARTER_SKILLS.map((skill) => {
                const active = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-800 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 cursor-pointer"
            >
              {saving ? 'Saving Profile...' : 'Save & Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
