import React, { useEffect, useState } from 'react';
import { Clock, Play, CheckCircle2, Copy, Briefcase } from 'lucide-react';
import { apiFetch } from '../api';
import type { TwinPayload } from '../types';

interface ModulePlacementsProps {
  twin: TwinPayload;
  onTwinUpdate: (updated: TwinPayload) => void;
}

interface MockQuestionView {
  id: string;
  category: string;
  difficulty: string;
  topicTag: string;
  question: string;
  options: string[];
}

export const ModulePlacements: React.FC<ModulePlacementsProps> = ({ twin, onTwinUpdate }) => {
  const [tab, setTab] = useState<'mock-centre' | 'internship-guide' | 'placement-prep'>('mock-centre');
  const [guide, setGuide] = useState<any>(null);
  const [categories, setCategories] = useState<string[]>([]);

  // Mock test runner state
  const [selectedCategory, setSelectedCategory] = useState('Quantitative Aptitude');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [questions, setQuestions] = useState<MockQuestionView[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [initialSeconds, setInitialSeconds] = useState(300);
  const [testActive, setTestActive] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiFetch<{ guide: any; categories: string[] }>('/api/placements/guide')
      .then((res) => {
        setGuide(res.guide);
        setCategories(res.categories);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!testActive || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [testActive, secondsLeft]);

  const startMockTest = async () => {
    setLoading(true);
    setTestResult(null);
    try {
      const data = await apiFetch<{ questions: MockQuestionView[]; timeLimitSec: number }>(
        `/api/mock-tests/questions?category=${encodeURIComponent(selectedCategory)}&difficulty=${encodeURIComponent(selectedDifficulty)}`
      );
      setQuestions(data.questions);
      setCurrentIdx(0);
      setAnswers({});
      setSecondsLeft(data.timeLimitSec);
      setInitialSeconds(data.timeLimitSec);
      setTestActive(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const submitMockTest = async () => {
    setLoading(true);
    try {
      const payloadAnswers = questions.map((q) => ({
        id: q.id,
        selectedIndex: answers[q.id] !== undefined ? answers[q.id] : -1,
      }));
      const res = await apiFetch<{ result: any } & TwinPayload>('/api/mock-tests/submit', {
        method: 'POST',
        body: JSON.stringify({
          category: selectedCategory,
          difficulty: selectedDifficulty === 'All' ? 'Mixed' : selectedDifficulty,
          timeTakenSec: Math.max(5, initialSeconds - secondsLeft),
          answers: payloadAnswers,
        }),
      });
      setTestActive(false);
      setTestResult(res.result);
      onTwinUpdate(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyTemplate = () => {
    if (guide?.coldEmailTemplate && navigator.clipboard) {
      navigator.clipboard.writeText(guide.coldEmailTemplate);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const fmtTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-blue-800">Module 07 · Internships, Placements & Mock Test Centre</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">Placement Preparation & Timed Mock Centre</h1>
          <p className="mt-1 text-sm text-slate-600">
            Practice across 13 timed technical, aptitude, and company-style test suites, plus complete internship and placement playbooks.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setTab('mock-centre')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === 'mock-centre' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Mock Test Centre (13 Suites)
          </button>
          <button
            type="button"
            onClick={() => setTab('internship-guide')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === 'internship-guide' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Internship Playbook
          </button>
          <button
            type="button"
            onClick={() => setTab('placement-prep')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === 'placement-prep' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Placement & Interview Bank
          </button>
        </div>
      </div>

      {tab === 'mock-centre' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Test Setup & Runner */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8">
            {!testActive && !testResult && (
              <div className="space-y-5">
                <h2 className="font-display text-lg font-bold text-slate-900">Configure Timed Practice Test</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Test Category (All 13 Suites)</label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Difficulty Level</label>
                    <select
                      value={selectedDifficulty}
                      onChange={(e) => setSelectedDifficulty(e.target.value as any)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                    >
                      <option value="All">Mixed Levels (Adaptive)</option>
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startMockTest}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  Start Timed Mock Test
                </button>
              </div>
            )}

            {testActive && questions.length > 0 && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                  <div>
                    <div className="text-xs font-semibold text-blue-800">{selectedCategory} · {questions[currentIdx].difficulty}</div>
                    <div className="text-xs text-slate-500">Question {currentIdx + 1} of {questions.length} · Topic: {questions[currentIdx].topicTag}</div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                    <Clock className="h-4 w-4 text-blue-800" />
                    {fmtTime(secondsLeft)}
                  </div>
                </div>

                {/* Question navigation palette */}
                <div className="flex flex-wrap gap-1.5">
                  {questions.map((q, i) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(i)}
                      className={`h-8 w-9 rounded-md font-mono text-xs font-semibold cursor-pointer ${
                        i === currentIdx
                          ? 'bg-blue-800 text-white'
                          : answers[q.id] !== undefined
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Q{i + 1}
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <div className="text-base font-semibold text-slate-900">{questions[currentIdx].question}</div>
                  <div className="mt-4 space-y-2.5">
                    {questions[currentIdx].options.map((opt, oi) => (
                      <label
                        key={opt}
                        className={`flex items-center gap-3 rounded-lg border p-3 text-sm cursor-pointer ${
                          answers[questions[currentIdx].id] === oi
                            ? 'border-blue-800 bg-blue-50 text-blue-950 font-medium'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`mock-${questions[currentIdx].id}`}
                          checked={answers[questions[currentIdx].id] === oi}
                          onChange={() => setAnswers({ ...answers, [questions[currentIdx].id]: oi })}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={currentIdx === questions.length - 1}
                      onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={submitMockTest}
                    disabled={loading}
                    className="rounded-lg bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    Submit & Grade Test
                  </button>
                </div>
              </div>
            )}

            {testResult && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <div className="text-xs font-semibold text-blue-800">{testResult.category} · Evaluation Complete</div>
                    <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
                      Score: {testResult.scorePercent}% ({testResult.correctCount}/{testResult.total})
                    </h2>
                    <div className="mt-1 text-xs text-slate-600">
                      Time taken: <span className="font-mono">{testResult.timeTakenSec}s</span> ·{' '}
                      {testResult.weakTopics.length > 0
                        ? `Weak topics flagged: ${testResult.weakTopics.join(', ')}`
                        : 'Zero weak topics detected in this attempt!'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={startMockTest}
                    className="rounded-lg bg-blue-800 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 cursor-pointer"
                  >
                    Retake With Fresh Order
                  </button>
                </div>

                <div className="space-y-3">
                  {testResult.detail.map((d: any, i: number) => (
                    <div
                      key={d.id + i}
                      className={`rounded-lg border p-4 text-xs ${
                        d.isCorrect ? 'border-emerald-200 bg-emerald-50 text-emerald-950' : 'border-red-200 bg-red-50 text-red-950'
                      }`}
                    >
                      <div className="font-semibold">
                        Q{i + 1} ({d.topicTag}) — {d.isCorrect ? 'Correct' : 'Incorrect'}
                      </div>
                      <div className="mt-1 font-medium text-slate-900">{d.question}</div>
                      <div className="mt-1">Explanation: {d.explanation}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Recent Attempt History */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
            <h2 className="font-display text-base font-bold text-slate-900">Recorded Mock Test History</h2>
            <p className="mt-0.5 text-xs text-slate-500">Every completed test updates your Readiness Score & Skill Gaps.</p>
            <div className="mt-4 space-y-3">
              {twin.snapshot.mockTests.length === 0 ? (
                <p className="text-xs text-slate-500">No mock tests recorded yet.</p>
              ) : (
                twin.snapshot.mockTests.slice(0, 8).map((attempt) => (
                  <div key={attempt.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                    <div className="flex items-center justify-between font-semibold text-slate-900">
                      <span>{attempt.category}</span>
                      <span className={`font-mono ${attempt.score_percent >= 60 ? 'text-emerald-700' : 'text-red-700'}`}>
                        {attempt.score_percent}%
                      </span>
                    </div>
                    <div className="mt-1 text-slate-500">
                      {attempt.difficulty} · {attempt.correct_count}/{attempt.total_questions} · {attempt.time_taken_sec}s
                    </div>
                    {attempt.weak_topics.length > 0 && (
                      <div className="mt-1 text-amber-800">Weak: {attempt.weak_topics.join(', ')}</div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'internship-guide' && guide && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Step-by-Step Internship Preparation Playbook</h2>
            <div className="space-y-3">
              {guide.internshipPlaybook.map((item: any) => (
                <div key={item.step} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-bold text-blue-900">{item.step}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">Professional Cold Outreach Email Template</h2>
                <button type="button" onClick={copyTemplate} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 font-sans text-xs leading-relaxed text-slate-800">
                {guide.coldEmailTemplate}
              </pre>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h3 className="font-display text-base font-bold text-slate-900">Follow-Up & Offer Evaluation Checklist</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
                <li>Wait 5–7 business days before sending one polite 3-sentence follow-up referencing your application date and project link.</li>
                <li>Evaluate internship quality: verify real mentorship, clear technical scope, and avoid programs charging fees for "guaranteed placement".</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {tab === 'placement-prep' && guide && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {guide.companyPlans.map((cp: any) => (
              <div key={cp.tier} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-800">
                  <Briefcase className="h-3.5 w-3.5" />
                  <span>Company-Tier Prep Plan</span>
                </div>
                <h3 className="mt-1.5 font-display text-base font-bold text-slate-900">{cp.tier}</h3>
                <p className="mt-2 text-xs text-slate-700"><span className="font-semibold">Focus:</span> {cp.focus}</p>
                <p className="mt-2 text-xs text-slate-600"><span className="font-semibold">Schedule:</span> {cp.timeline}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-base font-bold text-slate-900">Technical Interview Questions</h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-700">
                {guide.interviewQuestionBanks.technical.map((q: string) => (
                  <li key={q} className="rounded-lg bg-slate-50 p-2.5 border border-slate-200">{q}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-base font-bold text-slate-900">HR & STAR Behavioral Bank</h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-700">
                {guide.interviewQuestionBanks.hrBehavioral.map((q: string) => (
                  <li key={q} className="rounded-lg bg-slate-50 p-2.5 border border-slate-200">{q}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-base font-bold text-slate-900">Resume-Based Deep-Dive Questions</h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-700">
                {guide.interviewQuestionBanks.resumeBased.map((q: string) => (
                  <li key={q} className="rounded-lg bg-slate-50 p-2.5 border border-slate-200">{q}</li>
                ))}
              </ul>
              <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Practice answering these in the AI Career Agent!
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
