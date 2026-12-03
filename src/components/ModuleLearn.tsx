import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Search, BookOpen, Code2 } from 'lucide-react';
import { apiFetch } from '../api';
import type { ModuleId, TwinPayload } from '../types';

interface LearningTrackItem {
  trackId: string;
  trackName: string;
  category: string;
  topicId: string;
  title: string;
  difficulty: string;
  estimatedHours: number;
  introduction: string;
  whatItMeans: string;
  whyImportant: string;
  prerequisites: string[];
  stepByStepInstructions: string[];
  detailedExplanation: string[];
  simpleExampleTitle: string;
  simpleExampleCode: string;
  simpleExampleWalkthrough: string;
  realWorldApplications: string[];
  practicalExercise: {
    prompt: string;
    starterCode: string;
    hint: string;
    solutionExplanation: string;
  };
  dailyLearningTasks: string[];
  assignment: {
    title: string;
    instructions: string;
    deliverableFormat: string;
  };
  miniProject: {
    title: string;
    objective: string;
    features: string[];
  };
  linkedMockCategory: string;
  recommendedNextTopicId: string;
  recommendedNextLabel: string;
  quizPool: Array<{
    id: string;
    question: string;
    options: string[];
    conceptTag: string;
  }>;
  progress: {
    status: 'not_started' | 'in_progress' | 'completed';
    exercise_completed: number;
    assignment_submitted: number;
    assignment_notes: string;
    quiz_score: number;
    attempts: number;
  };
}

interface ModuleLearnProps {
  initialTrackId?: string;
  onTwinUpdate: (updated: TwinPayload) => void;
  onNavigate: (module: ModuleId) => void;
}

export const ModuleLearn: React.FC<ModuleLearnProps> = ({ initialTrackId, onTwinUpdate, onNavigate }) => {
  const [tracks, setTracks] = useState<LearningTrackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [activeTrackId, setActiveTrackId] = useState<string | null>(initialTrackId || null);

  // Active lesson interactive state
  const [exerciseAnswer, setExerciseAnswer] = useState('');
  const [exerciseFeedback, setExerciseFeedback] = useState<{ passed: boolean; text: string } | null>(null);
  const [assignmentNotes, setAssignmentNotes] = useState('');
  const [assignmentMsg, setAssignmentMsg] = useState('');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{
    scorePercent: number;
    passedQuiz: boolean;
    criteriaMet: boolean;
    review: Array<{
      id: string;
      question: string;
      isCorrect: boolean;
      explanation: string;
      conceptTag: string;
    }>;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadTracks = async () => {
    try {
      const data = await apiFetch<{ tracks: LearningTrackItem[] }>('/api/learn/tracks');
      setTracks(data.tracks);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTracks();
  }, []);

  useEffect(() => {
    if (initialTrackId) {
      setActiveTrackId(initialTrackId);
    }
  }, [initialTrackId]);

  const activeTrack = tracks.find((t) => t.trackId === activeTrackId) || null;

  useEffect(() => {
    if (activeTrack) {
      setAssignmentNotes(activeTrack.progress.assignment_notes || '');
      setExerciseAnswer('');
      setExerciseFeedback(null);
      setAssignmentMsg('');
      setQuizAnswers({});
      setQuizResult(null);
    }
  }, [activeTrackId]);

  const handleExerciseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrack) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ passed: boolean; feedback: string } & TwinPayload>('/api/learn/exercise', {
        method: 'POST',
        body: JSON.stringify({
          trackId: activeTrack.trackId,
          topicId: activeTrack.topicId,
          answer: exerciseAnswer,
        }),
      });
      setExerciseFeedback({ passed: res.passed, text: res.feedback });
      onTwinUpdate(res);
      await loadTracks();
    } catch (err: any) {
      setExerciseFeedback({ passed: false, text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrack) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string } & TwinPayload>('/api/learn/assignment', {
        method: 'POST',
        body: JSON.stringify({
          trackId: activeTrack.trackId,
          topicId: activeTrack.topicId,
          notes: assignmentNotes,
        }),
      });
      setAssignmentMsg(res.message);
      onTwinUpdate(res);
      await loadTracks();
    } catch (err: any) {
      setAssignmentMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuizSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrack) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<any>('/api/learn/quiz', {
        method: 'POST',
        body: JSON.stringify({
          trackId: activeTrack.trackId,
          topicId: activeTrack.topicId,
          answers: quizAnswers,
        }),
      });
      setQuizResult(res);
      onTwinUpdate(res);
      await loadTracks();
    } catch (err: any) {
      setAssignmentMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const categories = ['All', 'Programming', 'Core CS', 'Web & App', 'Data & AI', 'Cloud & Security', 'Career & Aptitude'];
  const filteredTracks = tracks.filter((t) => {
    const matchesCat = categoryFilter === 'All' || t.category === categoryFilter;
    const matchesSearch =
      !search.trim() ||
      t.trackName.toLowerCase().includes(search.toLowerCase()) ||
      t.title.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (loading) {
    return <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">Loading 21 structured learning tracks...</div>;
  }

  if (activeTrack) {
    const prog = activeTrack.progress;
    const nextTopic = tracks.find((t) => t.topicId === activeTrack.recommendedNextTopicId);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <button
            type="button"
            onClick={() => setActiveTrackId(null)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-800 hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            All 21 Learning Tracks
          </button>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className={prog.exercise_completed ? 'font-semibold text-emerald-700' : 'text-slate-500'}>
              {prog.exercise_completed ? 'Exercise Passed' : 'Exercise Pending'}
            </span>
            <span className="text-slate-300">·</span>
            <span className={prog.assignment_submitted ? 'font-semibold text-emerald-700' : 'text-slate-500'}>
              {prog.assignment_submitted ? 'Assignment Submitted' : 'Assignment Pending'}
            </span>
            <span className="text-slate-300">·</span>
            <span className={prog.quiz_score >= 60 ? 'font-semibold text-emerald-700' : 'text-slate-500'}>
              Quiz Best: {prog.quiz_score}% (Need &ge;60%)
            </span>
          </div>
        </div>

        {/* Lesson Header */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="text-xs font-medium text-slate-500">
            {activeTrack.category} · {activeTrack.trackName} · {activeTrack.difficulty} · {activeTrack.estimatedHours} hrs
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-bold text-slate-900">{activeTrack.title}</h1>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                prog.status === 'completed' ? 'text-emerald-700' : 'text-blue-800'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {prog.status === 'completed' ? 'Verified Completed' : 'In Progress — Complete All 3 Checks Below'}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">{activeTrack.introduction}</p>
        </div>

        {/* Core Conceptual Guide (1-8) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">1. What This Topic Means & Why It Matters</h2>
                <p className="mt-2 text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">Concept Definition: </span>
                  {activeTrack.whatItMeans}
                </p>
                <p className="mt-2 text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">Career Importance: </span>
                  {activeTrack.whyImportant}
                </p>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <h3 className="font-display text-base font-bold text-slate-900">2. Prerequisites & Step-by-Step Learning Path</h3>
                <div className="mt-2 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Prerequisites: </span>
                  {activeTrack.prerequisites.join(' · ')}
                </div>
                <ol className="mt-3 space-y-2 text-sm text-slate-700">
                  {activeTrack.stepByStepInstructions.map((step, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="font-mono text-xs font-bold text-blue-800 pt-0.5">0{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <h3 className="font-display text-base font-bold text-slate-900">3. Detailed Beginner-Friendly Explanation</h3>
                <div className="mt-2 space-y-2.5 text-sm leading-relaxed text-slate-700">
                  {activeTrack.detailedExplanation.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-blue-800" />
                  <h3 className="font-display text-base font-bold text-slate-900">4. Worked Example: {activeTrack.simpleExampleTitle}</h3>
                </div>
                <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
                  <code>{activeTrack.simpleExampleCode}</code>
                </pre>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-800">Walkthrough: </span>
                  {activeTrack.simpleExampleWalkthrough}
                </p>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <h3 className="font-display text-base font-bold text-slate-900">5. Real-World Applications</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                  {activeTrack.realWorldApplications.map((app) => (
                    <li key={app}>{app}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Interactive Practical Exercise */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">6. Practical Exercise (Required Check 1/3)</h2>
                {prog.exercise_completed === 1 && (
                  <span className="text-xs font-semibold text-emerald-700">Passed</span>
                )}
              </div>
              <p className="mt-2 text-sm text-slate-700">{activeTrack.practicalExercise.prompt}</p>
              <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800">
                <code>{activeTrack.practicalExercise.starterCode}</code>
              </pre>
              <form onSubmit={handleExerciseSubmit} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={exerciseAnswer}
                  onChange={(e) => setExerciseAnswer(e.target.value)}
                  placeholder="Type your answer or explanation here..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-800 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-800 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 cursor-pointer"
                >
                  Check Practical Exercise
                </button>
              </form>
              {exerciseFeedback && (
                <div
                  className={`mt-3 rounded-lg border px-4 py-3 text-xs ${
                    exerciseFeedback.passed
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  {exerciseFeedback.text}
                </div>
              )}
            </section>

            {/* Submittable Assignment */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">7. Assignment: {activeTrack.assignment.title} (Required Check 2/3)</h2>
                {prog.assignment_submitted === 1 && (
                  <span className="text-xs font-semibold text-emerald-700">Submitted</span>
                )}
              </div>
              <p className="mt-2 text-sm text-slate-700">{activeTrack.assignment.instructions}</p>
              <p className="mt-1 text-xs text-slate-500">Deliverable: {activeTrack.assignment.deliverableFormat}</p>
              <form onSubmit={handleAssignmentSubmit} className="mt-4 space-y-3">
                <textarea
                  rows={4}
                  required
                  value={assignmentNotes}
                  onChange={(e) => setAssignmentNotes(e.target.value)}
                  placeholder="Write your assignment code, logic steps, or reflection notes..."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-800 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  Submit Assignment
                </button>
              </form>
              {assignmentMsg && (
                <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-900">
                  {assignmentMsg}
                </div>
              )}
            </section>

            {/* Weekly Assessment Quiz */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">8. Topic Assessment & Concept Feedback (Required Check 3/3)</h2>
              <p className="mt-1 text-xs text-slate-500">
                Score at least 60% alongside your exercise and assignment to earn Verified Completion. Wrong answers reveal concept explanations immediately.
              </p>

              <form onSubmit={handleQuizSubmit} className="mt-4 space-y-4">
                {activeTrack.quizPool.map((q, qi) => (
                  <div key={q.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div className="text-xs font-semibold text-slate-500">Question {qi + 1} · {q.conceptTag}</div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">{q.question}</div>
                    <div className="mt-3 space-y-2">
                      {q.options.map((opt, oi) => (
                        <label key={opt} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                          <input
                            type="radio"
                            name={`q-${q.id}`}
                            checked={quizAnswers[q.id] === oi}
                            onChange={() => setQuizAnswers({ ...quizAnswers, [q.id]: oi })}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 cursor-pointer"
                >
                  Submit Topic Quiz
                </button>
              </form>

              {quizResult && (
                <div className="mt-5 space-y-3 border-t border-slate-200 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-display text-base font-bold text-slate-900">
                      Quiz Score: <span className="font-mono">{quizResult.scorePercent}%</span>{' '}
                      ({quizResult.passedQuiz ? 'Passed >=60%' : 'Below 60% — Review Concepts & Retry'})
                    </div>
                    {quizResult.criteriaMet && (
                      <span className="text-xs font-semibold text-emerald-700">Topic Verified Completed!</span>
                    )}
                  </div>

                  {quizResult.review.map((r) => (
                    <div
                      key={r.id}
                      className={`rounded-lg border p-3 text-xs ${
                        r.isCorrect ? 'border-emerald-200 bg-emerald-50 text-emerald-950' : 'border-red-200 bg-red-50 text-red-950'
                      }`}
                    >
                      <div className="font-semibold">
                        {r.isCorrect ? 'Correct' : 'Needs Review'} ({r.conceptTag}): {r.question}
                      </div>
                      <div className="mt-1">{r.explanation}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Sidebar: Daily Tasks, Mini-Project & Recommended Next */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-base font-bold text-slate-900">Daily Learning Plan</h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-700">
                {activeTrack.dailyLearningTasks.map((task) => (
                  <li key={task} className="rounded-lg bg-slate-50 p-2.5 border border-slate-200">
                    {task}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-base font-bold text-slate-900">Mini-Project Brief</h3>
              <div className="mt-2 text-sm font-semibold text-blue-800">{activeTrack.miniProject.title}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{activeTrack.miniProject.objective}</p>
              <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-slate-700">
                {activeTrack.miniProject.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">Mock Test & Next Topic</h3>
              <button
                type="button"
                onClick={() => onNavigate('placements')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                Practice "{activeTrack.linkedMockCategory}" Mock Test
              </button>
              {nextTopic && (
                <button
                  type="button"
                  onClick={() => setActiveTrackId(nextTopic.trackId)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-800 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-900 cursor-pointer"
                >
                  Next: {activeTrack.recommendedNextLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Academy Header Banner */}
      <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold text-blue-800">Module 03 · Learn & Upskill Academy</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            21 Structured Learning Tracks — Built to Teach, Not Just List
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Every track walks you from beginner intuition and worked code examples through hands-on exercises, assignments, mini-projects, and concept-checked quizzes. Topics unlock Verified Completion only when all 3 checks pass.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700">
            <span>Completed: {tracks.filter((t) => t.progress.status === 'completed').length}/21</span>
            <span>·</span>
            <span>In Progress: {tracks.filter((t) => t.progress.status === 'in_progress').length}</span>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="h-44 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            <img
              src="/src/assets/images/academy_learning_workspace_1796311716939.jpg"
              alt="Structured engineering study desk with laptop and notebook"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                categoryFilter === cat ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tracks (Python, SQL, OS...)"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs focus:border-blue-800 focus:outline-none"
          />
        </div>
      </div>

      {/* 21 Tracks Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredTracks.map((track) => {
          const status = track.progress.status;
          return (
            <div key={track.trackId} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{track.category} · {track.difficulty}</span>
                  <span
                    className={`font-semibold ${
                      status === 'completed'
                        ? 'text-emerald-700'
                        : status === 'in_progress'
                          ? 'text-blue-800'
                          : 'text-slate-500'
                    }`}
                  >
                    {status === 'completed' ? 'Verified' : status === 'in_progress' ? 'In Progress' : 'Not Started'}
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900">{track.trackName}</h2>
                <div className="mt-0.5 text-xs font-medium text-slate-700">{track.title}</div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">{track.introduction}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="font-mono text-xs text-slate-500">
                  Quiz: {track.progress.quiz_score}% · {track.estimatedHours}h
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTrackId(track.trackId)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  {status === 'not_started' ? 'Start Lesson' : 'Open Lesson'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
