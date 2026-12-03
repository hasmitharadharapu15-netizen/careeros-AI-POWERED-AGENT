import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Compass } from 'lucide-react';
import { apiFetch, setMemoryToken } from '../api';
import type { TwinPayload } from '../types';

interface LandingPageProps {
  onAuthenticated: (payload: TwinPayload) => void;
}

const SIX_USPS = [
  {
    num: '01.',
    title: 'Smart Skill Gap Detector',
    description:
      'Compares your current skills, academy coursework, and mock test results against your target career role, showing exact missing skills, difficulty levels, and before-and-after growth.',
  },
  {
    num: '02.',
    title: 'Next Best Action Engine',
    description:
      'Evaluates missed deadlines, weak test subjects, incomplete lessons, and career goals to surface one clear priority next step plus concise daily and weekly focus items.',
  },
  {
    num: '03.',
    title: 'Career Readiness Score (0–100)',
    description:
      'Calculates readiness dynamically from nine weighted dimensions, explicitly separating verified test and project evidence from self-reported profile estimates.',
  },
  {
    num: '04.',
    title: 'One Connected Student Profile',
    description:
      'Enter your education, skills, projects, certifications, and links once—then reuse them automatically across your resume, skill gaps, roadmap, and applications.',
  },
  {
    num: '05.',
    title: 'Project-Based Learning',
    description:
      'Matches practical Beginner, Intermediate, and Advanced builds to your skill gaps with prerequisites, milestones, GitHub README guidance, and description feedback.',
  },
  {
    num: '06.',
    title: 'Early Career Guidance',
    description:
      'Guides school students, 1st-year beginners, and non-coders through academic-year expectations and side-by-side field comparisons before they waste time on the wrong stack.',
  },
];

const EIGHT_MODULES = [
  { num: '01.', name: 'Discover', detail: 'Interest, strength, personality, aptitude, and technical baseline assessment with side-by-side path comparisons.' },
  { num: '02.', name: 'Roadmap', detail: 'Long-term, monthly, weekly, and daily tasks with skill dependencies and an automatic Career Recovery Engine.' },
  { num: '03.', name: 'Learn & Upskill', detail: '21 structured CS, coding, AI, cloud, aptitude, and soft-skill tracks with examples, exercises, assignments, and quizzes.' },
  { num: '04.', name: 'Build & Showcase', detail: 'Guided practical projects, milestone tracking, GitHub checklists, and evaluation feedback.' },
  { num: '05.', name: 'Opportunities', detail: 'Filterable internships, hackathons, workshops, certifications, and transparent official vs sample listings.' },
  { num: '06.', name: 'Professional Identity', detail: 'Connected student profile, 3-format resume builder, live preview, ATS score review, and cover letter drafting.' },
  { num: '07.', name: 'Internships & Placements', detail: 'Internship playbook, company-tier prep plans, STAR interview bank, and 13-category timed Mock Test Centre.' },
  { num: '08.', name: 'AI Career Agent', detail: 'Personal AI mentor grounded directly in your saved profile, skill gaps, test scores, and roadmap state.' },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onAuthenticated }) => {
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [academicYear, setAcademicYear] = useState('1st Year');
  const [targetRole, setTargetRole] = useState('Undecided (Exploring)');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body =
        authMode === 'register'
          ? { name, email, password, academicYear, targetRole }
          : { email, password };
      const data = await apiFetch<{ token: string } & TwinPayload>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      if (data.token) setMemoryToken(data.token);
      onAuthenticated(data);
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch<{ token: string } & TwinPayload>('/api/auth/demo', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      if (data.token) setMemoryToken(data.token);
      onAuthenticated(data);
    } catch (err: any) {
      setError(err.message || 'Could not load demo student profile.');
    } finally {
      setLoading(false);
    }
  };

  const scrollToAuth = (mode: 'register' | 'login') => {
    setAuthMode(mode);
    document.getElementById('get-started')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <a href="#top" className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            CareerOS
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#overview" className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Overview
            </a>
            <a href="#six-usps" className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Six USPs
            </a>
            <a href="#eight-modules" className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Eight Modules
            </a>
            <button
              type="button"
              onClick={() => scrollToAuth('login')}
              className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </nav>

          <button
            type="button"
            onClick={() => scrollToAuth('register')}
            className="rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start Career Twin
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero Section */}
        <section id="overview" className="mx-auto max-w-7xl px-6 py-12 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-sm font-semibold text-blue-800">
                  Your Personal AI Career Companion
                </p>
                <h1
                  className="mt-3 font-display font-bold tracking-tight text-slate-900"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
                >
                  From Career Confusion to Career Clarity.
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
                  CareerOS builds an evolving Career Digital Twin that understands your academic stage, interests, verified skills, and test performance—guiding you step by step on what to learn, why it matters, where to practice, and what to build next.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToAuth('register')}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-900 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Create Free Student Profile
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Explore Sample Student Twin
                </button>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-6 border-t border-slate-200 pt-6">
                <div>
                  <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">21</div>
                  <div className="mt-1 text-xs text-slate-500">Structured Learning Tracks</div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">13</div>
                  <div className="mt-1 text-xs text-slate-500">Timed Mock Test Categories</div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">0–100</div>
                  <div className="mt-1 text-xs text-slate-500">Evidence-Backed Readiness</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[320px] overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
                <img
                  src="/src/assets/images/hero_careeros_studio_1796311715861.jpg"
                  alt="University students collaborating at study tables in a sunlit engineering studio"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-6 text-white">
                  <div className="text-xs font-medium text-slate-200">
                    Adaptive Digital Twin · Verified Skill Proof · Recovery Scheduling
                  </div>
                  <div className="mt-1 font-display text-lg font-semibold">
                    Built for school learners, college students, and placement-ready freshers.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Six Major USPs */}
        <section id="six-usps" className="border-t border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-blue-800">Core Differentiators</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
                Six working engines powering your Career Digital Twin
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Every feature operates on your live SQLite student record rather than static checklists or generic advice.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {SIX_USPS.map((usp, index) => (
                <article
                  key={usp.title}
                  className={`rounded-xl border border-slate-200 bg-slate-50/70 p-6 ${
                    index === 0 ? 'lg:col-span-2 bg-white' : ''
                  }`}
                >
                  <div className="font-mono text-sm font-semibold text-blue-800">{usp.num}</div>
                  <h3 className="mt-2 font-display text-xl font-semibold text-slate-900">{usp.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{usp.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Eight Connected Modules */}
        <section id="eight-modules" className="border-t border-slate-200 bg-slate-50 py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-blue-800">Connected Ecosystem</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
                  Eight modules working from one shared student profile
                </h2>
              </div>
              <div className="text-sm text-slate-600">
                Updates in any lesson, test, or project recalculate readiness across all modules.
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {EIGHT_MODULES.map((mod) => (
                <div key={mod.name} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="font-mono text-xs font-semibold text-slate-500">{mod.num}</div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900">{mod.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{mod.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Auth & Registration Section */}
        <section id="get-started" className="border-t border-slate-200 bg-white py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-blue-800">Begin Your Journey</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
                Create your CareerOS account or inspect a live student profile
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Even if you are a beginner with zero coding experience and unsure which career suits you, CareerOS starts gently with Career Discovery and Early Guidance.
              </p>

              <div className="mt-8 space-y-4 border-t border-slate-200 pt-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Persistent SQLite Progress</div>
                    <div className="text-sm text-slate-600">Assessments, lesson completions, mock test history, projects, and resumes persist across refreshes.</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-800" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Transparent Verification & AI Mode</div>
                    <div className="text-sm text-slate-600">Distinguishes verified assessment proof from estimates, and clearly labels Demo Mode vs Live Gemini AI.</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Compass className="mt-0.5 h-5 w-5 shrink-0 text-slate-700" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Instant Demo Exploration</div>
                    <div className="text-sm text-slate-600">Try the pre-populated sample student (Ananya Sharma, 3rd Year CSE) with one click to inspect every chart and module.</div>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg border border-blue-800 bg-blue-50 px-5 py-2.5 text-sm font-semibold text-blue-900 transition-colors hover:bg-blue-100 cursor-pointer"
                >
                  Sign In as Sample Student (Ananya Sharma)
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
                <div className="flex gap-2 rounded-lg bg-slate-200/70 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setError('');
                    }}
                    className={`flex-1 rounded-md px-4 py-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      authMode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Create Account
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setError('');
                    }}
                    className={`flex-1 rounded-md px-4 py-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      authMode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Sign In
                  </button>
                </div>

                <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
                  {error && (
                    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                      {error}
                    </div>
                  )}

                  {authMode === 'register' && (
                    <div>
                      <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700">
                        Full Name
                      </label>
                      <input
                        id="reg-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Aarav Verma"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-800 focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="auth-email" className="block text-sm font-medium text-slate-700">
                      Email Address
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-800 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="auth-password" className="block text-sm font-medium text-slate-700">
                      Password
                    </label>
                    <input
                      id="auth-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-800 focus:outline-none"
                    />
                  </div>

                  {authMode === 'register' && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="reg-year" className="block text-sm font-medium text-slate-700">
                          Academic Stage
                        </label>
                        <select
                          id="reg-year"
                          value={academicYear}
                          onChange={(e) => setAcademicYear(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-800 focus:outline-none"
                        >
                          <option value="School / Beginner">School / Beginner</option>
                          <option value="1st Year">1st Year College</option>
                          <option value="2nd Year">2nd Year College</option>
                          <option value="3rd Year">3rd Year College</option>
                          <option value="Final Year">Final Year College</option>
                          <option value="Fresher / Graduate">Fresher / Graduate</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="reg-goal" className="block text-sm font-medium text-slate-700">
                          Career Goal
                        </label>
                        <select
                          id="reg-goal"
                          value={targetRole}
                          onChange={(e) => setTargetRole(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-800 focus:outline-none"
                        >
                          <option value="Undecided (Exploring)">Undecided (Guide Me)</option>
                          <option value="Full-Stack Software Engineer">Full-Stack Software Engineer</option>
                          <option value="AI & Machine Learning Engineer">AI & Machine Learning Engineer</option>
                          <option value="Data Scientist & Analyst">Data Scientist & Analyst</option>
                          <option value="Cybersecurity & AppSec Engineer">Cybersecurity & AppSec Engineer</option>
                          <option value="Cloud & DevOps Engineer">Cloud & DevOps Engineer</option>
                          <option value="Core Systems & Embedded Engineer">Core Systems & Embedded Engineer</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-blue-800 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-900 disabled:opacity-60 cursor-pointer"
                  >
                    {loading
                      ? 'Please wait...'
                      : authMode === 'register'
                        ? 'Create Account & Open CareerOS'
                        : 'Sign In to CareerOS'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <div className="font-semibold text-slate-700">CareerOS — From Career Confusion to Career Clarity</div>
          <div>8 Connected Modules · Evidence-Based Career Readiness · SQLite & Gemini AI</div>
        </div>
      </footer>
    </div>
  );
};
