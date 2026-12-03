import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db, initDatabase, hashPassword, verifyPassword } from './server/db.ts';
import {
  AuthenticatedRequest,
  clearSessionCookie,
  createSessionToken,
  requireAuth,
  setSessionCookie,
} from './server/auth.ts';
import {
  CAREER_PATHS,
  EARLY_CAREER_STAGE_GUIDE,
  FIELD_COMPARISONS,
  INTERNSHIP_AND_PLACEMENT_GUIDE,
  MOCK_QUESTION_BANK,
  MOCK_TEST_CATEGORIES,
  OPPORTUNITIES_CATALOG,
  PROJECT_CATALOG,
} from './server/data.ts';
import { LEARNING_TRACKS } from './server/curriculum.ts';
import {
  computeNextBestAction,
  computeReadinessScore,
  computeSkillGaps,
  getFullStudentSnapshot,
  recordReadinessSnapshot,
} from './server/scoring.ts';
import { generateCareerMentorReply, generateResumeFeedback } from './server/gemini.ts';

initDatabase();

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

function isValidHttpUrl(value: string): boolean {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function buildTwinPayload(userId: number) {
  const snapshot = getFullStudentSnapshot(userId);
  const skillGaps = computeSkillGaps(snapshot);
  const readiness = computeReadinessScore(snapshot);
  const nextBestAction = computeNextBestAction(snapshot, skillGaps);
  return {
    snapshot,
    readiness,
    skillGaps,
    nextBestAction,
    aiConfigured: Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY' &&
        process.env.GEMINI_API_KEY.trim().length > 12
    ),
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'CareerOS' });
});

// ================= AUTHENTICATION =================
app.post('/api/auth/register', (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  const academicYear = String(req.body?.academicYear ?? '1st Year').trim();
  const targetRole = String(req.body?.targetRole ?? 'Undecided (Exploring)').trim();

  if (name.length < 2) {
    res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    return;
  }

  const passwordHash = hashPassword(password);
  const info = db.prepare('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)').run(email, passwordHash, name);
  const userId = Number(info.lastInsertRowid);

  db.prepare(`
    INSERT INTO student_profiles (
      user_id, full_name, academic_year, target_role, experience_level,
      career_goal_clarity, onboarding_completed
    ) VALUES (?, ?, ?, ?, 'Beginner', ?, 0)
  `).run(userId, name, academicYear, targetRole, targetRole.includes('Undecided') ? 'Exploring' : 'Focused');

  db.prepare(`
    INSERT INTO resume_documents (user_id, template_style, summary, target_role, ats_score, ats_feedback)
    VALUES (?, 'modern', '', ?, 35, ?)
  `).run(
    userId,
    targetRole,
    JSON.stringify(['Complete your Student Profile, add 1+ practical project, and verify skills in Learn & Upskill.'])
  );

  db.prepare(`
    INSERT INTO notifications (user_id, title, message, category)
    VALUES (?, ?, ?, 'milestone')
  `).run(
    userId,
    'Welcome to CareerOS',
    'Start with Career Discovery to map your strengths and generate a tailored roadmap.'
  );

  recordReadinessSnapshot(userId);

  const token = createSessionToken(userId, email);
  setSessionCookie(req, res, token);
  res.status(201).json({ token, ...buildTwinPayload(userId) });
});

app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const user = db.prepare('SELECT id, email, password_hash FROM users WHERE email = ?').get(email) as
    | { id: number; email: string; password_hash: string }
    | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = createSessionToken(user.id, user.email);
  setSessionCookie(req, res, token);
  res.json({ token, ...buildTwinPayload(user.id) });
});

app.post('/api/auth/demo', (req, res) => {
  const demoUser = db.prepare('SELECT id, email FROM users WHERE email = ?').get('demo@careeros.edu') as
    | { id: number; email: string }
    | undefined;
  if (!demoUser) {
    res.status(404).json({ error: 'Demo student account not initialized.' });
    return;
  }
  const token = createSessionToken(demoUser.id, demoUser.email);
  setSessionCookie(req, res, token);
  res.json({ token, ...buildTwinPayload(demoUser.id) });
});

app.post('/api/auth/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json(buildTwinPayload(req.user!.id));
});

// ================= STUDENT PROFILE (USP 4) =================
app.put('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const body = req.body ?? {};
  const fullName = String(body.full_name ?? '').trim();
  const linkedinUrl = String(body.linkedin_url ?? '').trim();
  const githubUrl = String(body.github_url ?? '').trim();

  if (fullName.length < 2) {
    res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    return;
  }
  if (!isValidHttpUrl(linkedinUrl) || !isValidHttpUrl(githubUrl)) {
    res.status(400).json({ error: 'LinkedIn and GitHub URLs must start with http:// or https://.' });
    return;
  }

  const existing = db.prepare('SELECT baseline_skills FROM student_profiles WHERE user_id = ?').get(userId) as
    | { baseline_skills: string }
    | undefined;
  const techSkills = Array.isArray(body.technical_skills) ? body.technical_skills : [];
  const baseline = existing?.baseline_skills && existing.baseline_skills !== '[]'
    ? existing.baseline_skills
    : JSON.stringify(techSkills.map((s: any) => ({ name: s.name, level: s.level || 'Beginner' })));

  const dailyHours = Math.max(0.5, Math.min(12, Number(body.daily_hours) || 2));

  db.prepare(`
    UPDATE student_profiles SET
      full_name = ?,
      college = ?,
      degree = ?,
      branch = ?,
      academic_year = ?,
      target_role = ?,
      experience_level = ?,
      daily_hours = ?,
      interests = ?,
      technical_skills = ?,
      baseline_skills = ?,
      soft_skills = ?,
      certifications = ?,
      achievements = ?,
      linkedin_url = ?,
      github_url = ?,
      portfolio_bio = ?,
      career_goal_clarity = ?,
      onboarding_completed = 1,
      updated_at = datetime('now')
    WHERE user_id = ?
  `).run(
    fullName,
    String(body.college ?? '').trim(),
    String(body.degree ?? '').trim(),
    String(body.branch ?? '').trim(),
    String(body.academic_year ?? '1st Year').trim(),
    String(body.target_role ?? 'Full-Stack Software Engineer').trim(),
    String(body.experience_level ?? 'Beginner').trim(),
    dailyHours,
    JSON.stringify(Array.isArray(body.interests) ? body.interests : []),
    JSON.stringify(techSkills),
    baseline,
    JSON.stringify(Array.isArray(body.soft_skills) ? body.soft_skills : []),
    JSON.stringify(Array.isArray(body.certifications) ? body.certifications : []),
    JSON.stringify(Array.isArray(body.achievements) ? body.achievements : []),
    linkedinUrl,
    githubUrl,
    String(body.portfolio_bio ?? '').trim(),
    String(body.career_goal_clarity ?? 'Focused').trim(),
    userId
  );

  db.prepare('UPDATE users SET name = ? WHERE id = ?').run(fullName, userId);
  recordReadinessSnapshot(userId);
  res.json(buildTwinPayload(userId));
});

// ================= MODULE 1: DISCOVER =================
app.get('/api/discover/catalog', (_req, res) => {
  res.json({
    careerPaths: CAREER_PATHS,
    earlyStageGuide: EARLY_CAREER_STAGE_GUIDE,
    fieldComparisons: FIELD_COMPARISONS,
  });
});

app.post('/api/discover/assess', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const {
    interests = {},
    strengths = [],
    weaknesses = [],
    workPreferences = {},
    aptitudeAnswers = [],
    techAnswers = [],
    selectedGoal = '',
  } = req.body ?? {};

  // Score aptitude & tech mini-questions deterministically
  const aptKey = [1, 2, 1]; // expected correct option indexes
  const techKey = [1, 2, 0];
  const aptCorrect = Array.isArray(aptitudeAnswers)
    ? aptitudeAnswers.filter((ans, idx) => Number(ans) === aptKey[idx]).length
    : 0;
  const techCorrect = Array.isArray(techAnswers)
    ? techAnswers.filter((ans, idx) => Number(ans) === techKey[idx]).length
    : 0;

  const aptitudeScore = Math.round(((aptCorrect + 0.5) / 3.5) * 100);
  const techBaselineScore = Math.round(((techCorrect + 0.5) / 3.5) * 100);

  // Match interests to career paths
  const scoredPaths = CAREER_PATHS.map((pathSpec) => {
    let score = 58;
    if (pathSpec.id === 'swe-fullstack') score += Number(interests.buildingApps || 3) * 7;
    if (pathSpec.id === 'ai-ml-engineer') score += Number(interests.aiMath || 3) * 7;
    if (pathSpec.id === 'data-scientist') score += Number(interests.dataAnalysis || 3) * 7;
    if (pathSpec.id === 'cybersecurity-analyst') score += Number(interests.securityNetworks || 3) * 7;
    if (pathSpec.id === 'cloud-devops') score += Number(interests.cloudInfra || 3) * 7;
    if (pathSpec.id === 'core-systems') score += Number(interests.lowLevelSystems || 3) * 7;

    score += Math.round((aptitudeScore + techBaselineScore) / 25);
    return {
      id: pathSpec.id,
      role: pathSpec.title,
      match: Math.min(97, score),
      difficulty: pathSpec.difficulty,
      reason: pathSpec.summary,
    };
  }).sort((a, b) => b.match - a.match);

  const chosenGoal = selectedGoal || scoredPaths[0].role;

  db.prepare(`
    INSERT INTO career_assessments (
      user_id, interests_scores, strengths, weaknesses, work_preferences,
      aptitude_score, tech_baseline_score, recommended_paths, selected_goal
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    JSON.stringify(interests),
    JSON.stringify(Array.isArray(strengths) ? strengths : []),
    JSON.stringify(Array.isArray(weaknesses) ? weaknesses : []),
    JSON.stringify(workPreferences),
    aptitudeScore,
    techBaselineScore,
    JSON.stringify(scoredPaths.slice(0, 4)),
    chosenGoal
  );

  db.prepare(`
    UPDATE student_profiles
    SET target_role = ?, career_goal_clarity = 'Focused', onboarding_completed = 1, updated_at = datetime('now')
    WHERE user_id = ?
  `).run(chosenGoal, userId);

  db.prepare(`
    INSERT INTO notifications (user_id, title, message, category)
    VALUES (?, ?, ?, 'milestone')
  `).run(
    userId,
    'Career Discovery Completed',
    `Target role updated to "${chosenGoal}". Generate your personalized roadmap to start closing skill gaps.`
  );

  recordReadinessSnapshot(userId);
  res.json({
    assessment: {
      aptitudeScore,
      techBaselineScore,
      recommendedPaths: scoredPaths.slice(0, 4),
      selectedGoal: chosenGoal,
    },
    ...buildTwinPayload(userId),
  });
});

// ================= MODULE 2: ROADMAP & RECOVERY ENGINE =================
app.post('/api/roadmap/generate', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const snap = getFullStudentSnapshot(userId);
  const gaps = computeSkillGaps(snap);
  const targetRole = String(req.body?.targetRole || snap.profile?.target_role || 'Full-Stack Software Engineer');
  const dailyHours = Math.max(1, Number(snap.profile?.daily_hours || 2));
  const academicYear = snap.profile?.academic_year || '2nd Year';

  // Preserve completed tasks, replace uncompleted tasks with a fresh personalized plan
  db.prepare("DELETE FROM roadmap_items WHERE user_id = ? AND status != 'completed'").run(userId);

  const today = new Date();
  const addDays = (days: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };

  const priorityGaps = gaps.criticalGaps.length ? gaps.criticalGaps : gaps.gaps;
  const firstGap = priorityGaps[0];
  const secondGap = priorityGaps[1] || priorityGaps[0];
  const matchingProject =
    PROJECT_CATALOG.find((p) => p.targetRoles.includes(targetRole)) || PROJECT_CATALOG[0];

  const generated = [
    {
      phase: 'Daily',
      title: `Start ${firstGap.recommendedTrackName} Foundations`,
      description: `Close your highest-priority gap (${firstGap.skill}: ${firstGap.currentLevel} -> ${firstGap.targetLevel}) with ${dailyHours}h/day focused practice.`,
      action_steps: [
        `Open ${firstGap.recommendedTrackName} inside Learn & Upskill`,
        'Complete the Beginner Walkthrough & Practical Exercise',
        'Submit your assignment reflection',
      ],
      skill_dependency: 'None — Entry Priority',
      due_date: addDays(2),
      estimated_hours: Math.max(2, Math.round(dailyHours * 1.5)),
      milestone_type: 'learning',
      order_index: 1,
    },
    {
      phase: 'Weekly',
      title: `Pass ${firstGap.recommendedTrackName} Assessment & Mock Quiz`,
      description: `Verify your mastery (>=60% quiz score) so your Career Readiness Score counts verified competency rather than self-estimates.`,
      action_steps: [
        `Score >=60% on the ${firstGap.recommendedTrackName} topic quiz`,
        'Review explanations for any missed concepts',
        'Attempt a Beginner timed Mock Test',
      ],
      skill_dependency: firstGap.recommendedTrackName,
      due_date: addDays(6),
      estimated_hours: 3,
      milestone_type: 'assessment',
      order_index: 2,
    },
    {
      phase: 'Weekly',
      title: `Upskill Secondary Priority: ${secondGap.recommendedTrackName}`,
      description: `${secondGap.whyItMatters}`,
      action_steps: [
        `Read ${secondGap.recommendedTrackName} instructions and simple examples`,
        'Complete daily learning drill and assignment',
        'Complete weekly checkpoint test',
      ],
      skill_dependency: firstGap.skill,
      due_date: addDays(12),
      estimated_hours: 4,
      milestone_type: 'learning',
      order_index: 3,
    },
    {
      phase: 'Monthly',
      title: `Build Portfolio Project: ${matchingProject.title}`,
      description: `${matchingProject.problemStatement}`,
      action_steps: matchingProject.milestones,
      skill_dependency: `${firstGap.skill} + Git & GitHub`,
      due_date: addDays(25),
      estimated_hours: 12,
      milestone_type: 'project',
      order_index: 4,
    },
    {
      phase: 'Long-Term',
      title: `${academicYear} Milestone: ${targetRole} Readiness Gate`,
      description: `Reach 75+ Career Readiness Score, complete ATS resume review, and track target internships/opportunities.`,
      action_steps: [
        'Achieve >=75 ATS Resume Score in Professional Identity',
        'Complete 2 Company-Style Placement Mock Tests',
        'Apply to 5 verified or sample target opportunities',
      ],
      skill_dependency: 'Core Tracks + 1 Documented Project',
      due_date: addDays(60),
      estimated_hours: 20,
      milestone_type: 'application',
      order_index: 5,
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO roadmap_items (
      user_id, phase, title, description, action_steps, skill_dependency,
      due_date, estimated_hours, status, milestone_type, order_index
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
  `);

  for (const item of generated) {
    stmt.run(
      userId,
      item.phase,
      item.title,
      item.description,
      JSON.stringify(item.action_steps),
      item.skill_dependency,
      item.due_date,
      item.estimated_hours,
      item.milestone_type,
      item.order_index
    );
  }

  recordReadinessSnapshot(userId);
  res.json(buildTwinPayload(userId));
});

app.patch('/api/roadmap/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const itemId = Number(req.params.id);
  const status = String(req.body?.status ?? '');
  const allowed = ['pending', 'in_progress', 'completed', 'missed', 'recovered'];

  if (!allowed.includes(status)) {
    res.status(400).json({ error: 'Invalid roadmap status.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM roadmap_items WHERE id = ? AND user_id = ?').get(itemId, userId);
  if (!existing) {
    res.status(404).json({ error: 'Roadmap task not found.' });
    return;
  }

  const completedAt = status === 'completed' ? new Date().toISOString().slice(0, 10) : null;
  db.prepare('UPDATE roadmap_items SET status = ?, completed_at = ? WHERE id = ? AND user_id = ?').run(
    status,
    completedAt,
    itemId,
    userId
  );

  if (status === 'completed') {
    db.prepare('UPDATE student_profiles SET learning_streak = learning_streak + 1 WHERE user_id = ?').run(userId);
  }

  recordReadinessSnapshot(userId);
  res.json(buildTwinPayload(userId));
});

app.post('/api/roadmap/recover', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const todayStr = new Date().toISOString().slice(0, 10);
  const snap = getFullStudentSnapshot(userId);
  const dailyHours = Math.max(1, Number(snap.profile?.daily_hours || 2));

  const overdue = db
    .prepare("SELECT * FROM roadmap_items WHERE user_id = ? AND status != 'completed' AND (status = 'missed' OR due_date < ?)")
    .all(userId, todayStr) as Record<string, any>[];

  if (overdue.length === 0) {
    res.json({ recoveredCount: 0, message: 'No missed or overdue tasks found — your roadmap is on schedule.', ...buildTwinPayload(userId) });
    return;
  }

  let dayOffset = 2;
  const updateStmt = db.prepare('UPDATE roadmap_items SET due_date = ?, status = ?, estimated_hours = ? WHERE id = ? AND user_id = ?');

  for (const item of overdue) {
    const newDate = new Date();
    newDate.setDate(newDate.getDate() + dayOffset);
    // Compress estimated hours gently to prevent burnout while preserving core outcome
    const adjustedHours = Math.max(1, Math.min(Number(item.estimated_hours) || 2, Math.round(dailyHours * 2)));
    updateStmt.run(newDate.toISOString().slice(0, 10), 'recovered', adjustedHours, item.id, userId);
    dayOffset += 3;
  }

  db.prepare(`
    INSERT INTO notifications (user_id, title, message, category)
    VALUES (?, ?, ?, 'recovery')
  `).run(
    userId,
    'Career Recovery Schedule Activated',
    `Rescheduled ${overdue.length} missed task(s) across upcoming days paced to ${dailyHours} hrs/day without losing your completed progress.`
  );

  recordReadinessSnapshot(userId);
  res.json({
    recoveredCount: overdue.length,
    message: `Recovered ${overdue.length} missed task(s) into a realistic paced schedule.`,
    ...buildTwinPayload(userId),
  });
});

// ================= MODULE 3: LEARN & UPSKILL =================
app.get('/api/learn/tracks', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const progressRows = db.prepare('SELECT * FROM lesson_progress WHERE user_id = ?').all(userId) as Record<string, any>[];

  const tracks = LEARNING_TRACKS.map((topic) => {
    const prog = progressRows.find((p) => p.track_id === topic.trackId && p.topic_id === topic.topicId);
    return {
      ...topic,
      progress: prog || {
        status: 'not_started',
        exercise_completed: 0,
        assignment_submitted: 0,
        assignment_notes: '',
        quiz_score: 0,
        attempts: 0,
      },
    };
  });

  res.json({ tracks });
});

app.post('/api/learn/exercise', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const trackId = String(req.body?.trackId ?? '');
  const topicId = String(req.body?.topicId ?? '');
  const answer = String(req.body?.answer ?? '').trim();

  const topic = LEARNING_TRACKS.find((t) => t.trackId === trackId && t.topicId === topicId);
  if (!topic) {
    res.status(404).json({ error: 'Learning topic not found.' });
    return;
  }
  if (answer.length < 2) {
    res.status(400).json({ error: 'Please write your exercise answer or reasoning before checking.' });
    return;
  }

  const lower = answer.toLowerCase();
  const matched = topic.practicalExercise.expectedAnswerKeywords.some((kw) => lower.includes(kw.toLowerCase()));

  db.prepare(`
    INSERT INTO lesson_progress (user_id, track_id, topic_id, status, exercise_completed)
    VALUES (?, ?, ?, 'in_progress', ?)
    ON CONFLICT(user_id, track_id, topic_id) DO UPDATE SET
      exercise_completed = MAX(exercise_completed, excluded.exercise_completed),
      status = CASE WHEN status = 'not_started' THEN 'in_progress' ELSE status END,
      updated_at = datetime('now')
  `).run(userId, trackId, topicId, matched ? 1 : 0);

  res.json({
    passed: matched,
    feedback: matched
      ? `Correct understanding! ${topic.practicalExercise.solutionExplanation}`
      : `Not quite yet — Hint: ${topic.practicalExercise.hint}. Review the example above and try again.`,
    ...buildTwinPayload(userId),
  });
});

app.post('/api/learn/assignment', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const trackId = String(req.body?.trackId ?? '');
  const topicId = String(req.body?.topicId ?? '');
  const notes = String(req.body?.notes ?? '').trim();

  const topic = LEARNING_TRACKS.find((t) => t.trackId === trackId && t.topicId === topicId);
  if (!topic) {
    res.status(404).json({ error: 'Learning topic not found.' });
    return;
  }
  if (notes.length < 15) {
    res.status(400).json({ error: 'Please provide a substantive assignment response (at least 15 characters).' });
    return;
  }

  db.prepare(`
    INSERT INTO lesson_progress (user_id, track_id, topic_id, status, assignment_submitted, assignment_notes)
    VALUES (?, ?, ?, 'in_progress', 1, ?)
    ON CONFLICT(user_id, track_id, topic_id) DO UPDATE SET
      assignment_submitted = 1,
      assignment_notes = excluded.assignment_notes,
      status = CASE WHEN status = 'not_started' THEN 'in_progress' ELSE status END,
      updated_at = datetime('now')
  `).run(userId, trackId, topicId, notes);

  // Check if all completion criteria now met
  const row = db
    .prepare('SELECT * FROM lesson_progress WHERE user_id = ? AND track_id = ? AND topic_id = ?')
    .get(userId, trackId, topicId) as Record<string, any>;

  let completedNow = false;
  if (row && row.exercise_completed === 1 && row.assignment_submitted === 1 && row.quiz_score >= 60) {
    db.prepare("UPDATE lesson_progress SET status = 'completed', completed_at = datetime('now') WHERE id = ?").run(row.id);
    completedNow = true;
    promoteSkillVerified(userId, topic.trackName);
  }

  recordReadinessSnapshot(userId);
  res.json({
    submitted: true,
    completedNow,
    message: completedNow
      ? 'Assignment submitted and all completion criteria met! Topic marked Completed.'
      : 'Assignment saved! Complete the Practical Exercise and score >=60% on the Topic Assessment to mark this topic Completed.',
    ...buildTwinPayload(userId),
  });
});

app.post('/api/learn/quiz', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const trackId = String(req.body?.trackId ?? '');
  const topicId = String(req.body?.topicId ?? '');
  const answers = req.body?.answers as Record<string, number> | undefined;

  const topic = LEARNING_TRACKS.find((t) => t.trackId === trackId && t.topicId === topicId);
  if (!topic) {
    res.status(404).json({ error: 'Learning topic not found.' });
    return;
  }
  if (!answers || typeof answers !== 'object') {
    res.status(400).json({ error: 'Please answer the assessment questions before submitting.' });
    return;
  }

  let correct = 0;
  const review = topic.quizPool.map((q) => {
    const chosen = Number(answers[q.id]);
    const isCorrect = chosen === q.correctIndex;
    if (isCorrect) correct += 1;
    return {
      id: q.id,
      question: q.question,
      chosenIndex: chosen,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
      conceptTag: q.conceptTag,
    };
  });

  const scorePercent = Math.round((correct / topic.quizPool.length) * 100);

  db.prepare(`
    INSERT INTO lesson_progress (user_id, track_id, topic_id, status, quiz_score, attempts)
    VALUES (?, ?, ?, 'in_progress', ?, 1)
    ON CONFLICT(user_id, track_id, topic_id) DO UPDATE SET
      quiz_score = MAX(quiz_score, excluded.quiz_score),
      attempts = attempts + 1,
      status = CASE WHEN status = 'not_started' THEN 'in_progress' ELSE status END,
      updated_at = datetime('now')
  `).run(userId, trackId, topicId, scorePercent);

  const row = db
    .prepare('SELECT * FROM lesson_progress WHERE user_id = ? AND track_id = ? AND topic_id = ?')
    .get(userId, trackId, topicId) as Record<string, any>;

  const criteriaMet = Boolean(row && row.exercise_completed === 1 && row.assignment_submitted === 1 && scorePercent >= 60);
  if (criteriaMet) {
    db.prepare("UPDATE lesson_progress SET status = 'completed', completed_at = datetime('now') WHERE id = ?").run(row.id);
    promoteSkillVerified(userId, topic.trackName);
    db.prepare(`
      INSERT INTO notifications (user_id, title, message, category)
      VALUES (?, ?, ?, 'milestone')
    `).run(userId, `Track Completed: ${topic.trackName}`, `Scored ${scorePercent}% and met all exercise + assignment criteria. Next up: ${topic.recommendedNextLabel}.`);
  }

  recordReadinessSnapshot(userId);
  res.json({
    scorePercent,
    correct,
    total: topic.quizPool.length,
    passedQuiz: scorePercent >= 60,
    criteriaMet,
    review,
    ...buildTwinPayload(userId),
  });
});

function promoteSkillVerified(userId: number, trackName: string) {
  const row = db.prepare('SELECT technical_skills FROM student_profiles WHERE user_id = ?').get(userId) as
    | { technical_skills: string }
    | undefined;
  if (!row) return;
  let skills: Array<{ name: string; level: string; verified?: boolean; source?: string }> = [];
  try {
    skills = JSON.parse(row.technical_skills);
  } catch {
    skills = [];
  }
  const idx = skills.findIndex(
    (s) => s.name.toLowerCase().includes(trackName.toLowerCase()) || trackName.toLowerCase().includes(s.name.toLowerCase())
  );
  if (idx >= 0) {
    skills[idx].verified = true;
    skills[idx].source = 'CareerOS Academy Verified';
    if (skills[idx].level === 'Beginner' || skills[idx].level === 'Missing') {
      skills[idx].level = 'Intermediate';
    }
  } else {
    skills.push({ name: trackName, level: 'Intermediate', verified: true, source: 'CareerOS Academy Verified' });
  }
  db.prepare('UPDATE student_profiles SET technical_skills = ?, learning_streak = learning_streak + 1 WHERE user_id = ?').run(
    JSON.stringify(skills),
    userId
  );
}

// ================= MODULE 4: BUILD & SHOWCASE (USP 5) =================
app.get('/api/projects/catalog', (_req, res) => {
  res.json({ catalog: PROJECT_CATALOG });
});

app.post('/api/projects', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const title = String(req.body?.title ?? '').trim();
  const level = String(req.body?.level ?? 'Beginner');
  const domain = String(req.body?.domain ?? 'Software Engineering').trim();
  const problemStatement = String(req.body?.problem_statement ?? '').trim();
  const githubUrl = String(req.body?.github_url ?? '').trim();

  if (title.length < 3) {
    res.status(400).json({ error: 'Project title must be at least 3 characters.' });
    return;
  }
  if (!isValidHttpUrl(githubUrl)) {
    res.status(400).json({ error: 'GitHub URL must start with http:// or https://.' });
    return;
  }

  const milestones = Array.isArray(req.body?.milestones)
    ? req.body.milestones.map((m: any) => (typeof m === 'string' ? { title: m, done: false } : { title: String(m.title), done: Boolean(m.done) }))
    : [
        { title: 'Define problem statement & architecture', done: false },
        { title: 'Implement core working feature', done: false },
        { title: 'Write unit tests & GitHub README', done: false },
      ];

  const feedback = evaluateProjectDescription(problemStatement, req.body?.documentation_notes || '', githubUrl, milestones);

  db.prepare(`
    INSERT INTO projects (
      user_id, title, level, domain, problem_statement, objectives,
      tech_stack, prerequisites, milestones, github_url, documentation_notes, evaluation_feedback, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_progress')
  `).run(
    userId,
    title,
    level,
    domain,
    problemStatement,
    JSON.stringify(Array.isArray(req.body?.objectives) ? req.body.objectives : []),
    JSON.stringify(Array.isArray(req.body?.tech_stack) ? req.body.tech_stack : []),
    JSON.stringify(Array.isArray(req.body?.prerequisites) ? req.body.prerequisites : []),
    JSON.stringify(milestones),
    githubUrl,
    String(req.body?.documentation_notes ?? '').trim(),
    feedback
  );

  recordReadinessSnapshot(userId);
  res.status(201).json(buildTwinPayload(userId));
});

app.patch('/api/projects/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const projectId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?').get(projectId, userId) as
    | Record<string, any>
    | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }

  const githubUrl = req.body?.github_url !== undefined ? String(req.body.github_url).trim() : existing.github_url;
  if (!isValidHttpUrl(githubUrl)) {
    res.status(400).json({ error: 'GitHub URL must start with http:// or https://.' });
    return;
  }

  const milestones = Array.isArray(req.body?.milestones)
    ? req.body.milestones
    : JSON.parse(existing.milestones || '[]');
  const problemStatement =
    req.body?.problem_statement !== undefined ? String(req.body.problem_statement).trim() : existing.problem_statement;
  const documentationNotes =
    req.body?.documentation_notes !== undefined ? String(req.body.documentation_notes).trim() : existing.documentation_notes;

  const allMilestonesDone = milestones.length > 0 && milestones.every((m: any) => Boolean(m.done));
  const status = req.body?.status || (allMilestonesDone ? 'completed' : 'in_progress');
  const feedback = evaluateProjectDescription(problemStatement, documentationNotes, githubUrl, milestones);

  db.prepare(`
    UPDATE projects SET
      problem_statement = ?,
      milestones = ?,
      github_url = ?,
      documentation_notes = ?,
      evaluation_feedback = ?,
      status = ?,
      updated_at = datetime('now')
    WHERE id = ? AND user_id = ?
  `).run(problemStatement, JSON.stringify(milestones), githubUrl, documentationNotes, feedback, status, projectId, userId);

  recordReadinessSnapshot(userId);
  res.json(buildTwinPayload(userId));
});

app.delete('/api/projects/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const projectId = Number(req.params.id);
  const info = db.prepare('DELETE FROM projects WHERE id = ? AND user_id = ?').run(projectId, userId);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  recordReadinessSnapshot(userId);
  res.json(buildTwinPayload(userId));
});

function evaluateProjectDescription(
  problem: string,
  docs: string,
  githubUrl: string,
  milestones: Array<{ title: string; done: boolean }>
): string {
  const notes: string[] = [];
  if (problem.length < 40) {
    notes.push('Expand your problem statement to clearly identify who faces this issue and why existing solutions fall short.');
  } else {
    notes.push('Clear problem framing.');
  }
  if (!githubUrl) {
    notes.push('Attach a GitHub repository URL so recruiters and CareerOS can verify code structure.');
  } else {
    notes.push('GitHub link attached.');
  }
  if (docs.length < 30) {
    notes.push('Add architectural details, setup commands, and edge cases tested in your documentation notes.');
  } else {
    notes.push('Good technical documentation notes.');
  }
  const doneCount = milestones.filter((m) => m.done).length;
  notes.push(`Milestones progress: ${doneCount}/${milestones.length} completed.`);
  return notes.join(' ');
}

// ================= MODULE 5: OPPORTUNITIES =================
app.get('/api/opportunities', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const tracked = db.prepare('SELECT * FROM opportunity_applications WHERE user_id = ?').all(userId) as Record<string, any>[];
  const opportunities = OPPORTUNITIES_CATALOG.map((opp) => {
    const appRow = tracked.find((t) => t.opportunity_id === opp.id);
    return {
      ...opp,
      trackedStatus: appRow?.status || null,
      trackedNotes: appRow?.notes || '',
    };
  });
  res.json({ opportunities, tracked });
});

app.post('/api/opportunities/track', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const opportunityId = String(req.body?.opportunity_id ?? '').trim();
  const title = String(req.body?.title ?? '').trim();
  const company = String(req.body?.company ?? '').trim();
  const type = String(req.body?.type ?? 'Internship').trim();
  const status = String(req.body?.status ?? 'Saved').trim();
  const deadline = String(req.body?.deadline ?? '').trim();
  const notes = String(req.body?.notes ?? '').trim();

  if (!opportunityId || !title) {
    res.status(400).json({ error: 'Opportunity ID and title are required.' });
    return;
  }

  const appliedAt = ['Applied', 'Interviewing', 'Offer'].includes(status) ? new Date().toISOString().slice(0, 10) : null;

  db.prepare(`
    INSERT INTO opportunity_applications (user_id, opportunity_id, title, company, type, status, deadline, notes, applied_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id, opportunity_id) DO UPDATE SET
      status = excluded.status,
      notes = excluded.notes,
      applied_at = COALESCE(opportunity_applications.applied_at, excluded.applied_at),
      updated_at = datetime('now')
  `).run(userId, opportunityId, title, company, type, status, deadline, notes, appliedAt);

  recordReadinessSnapshot(userId);
  res.json(buildTwinPayload(userId));
});

// ================= MODULE 6: PROFESSIONAL IDENTITY =================
app.put('/api/resume', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const templateStyle = String(req.body?.template_style ?? 'modern');
  const summary = String(req.body?.summary ?? '').trim();
  const targetRole = String(req.body?.target_role ?? '').trim();
  const coverLetter = String(req.body?.cover_letter ?? '').trim();

  db.prepare(`
    INSERT INTO resume_documents (user_id, template_style, summary, target_role, cover_letter, updated_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(user_id) DO UPDATE SET
      template_style = excluded.template_style,
      summary = excluded.summary,
      target_role = excluded.target_role,
      cover_letter = excluded.cover_letter,
      updated_at = datetime('now')
  `).run(userId, templateStyle, summary, targetRole, coverLetter);

  recordReadinessSnapshot(userId);
  res.json(buildTwinPayload(userId));
});

app.post('/api/resume/ats-review', requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const review = await generateResumeFeedback(userId);

  db.prepare(`
    UPDATE resume_documents
    SET ats_score = ?, ats_feedback = ?, updated_at = datetime('now')
    WHERE user_id = ?
  `).run(review.atsScore, JSON.stringify(review.feedback), userId);

  recordReadinessSnapshot(userId);
  res.json({
    review,
    ...buildTwinPayload(userId),
  });
});

// ================= MODULE 7: PLACEMENTS & MOCK TEST CENTRE =================
app.get('/api/placements/guide', (_req, res) => {
  res.json({
    guide: INTERNSHIP_AND_PLACEMENT_GUIDE,
    categories: MOCK_TEST_CATEGORIES,
  });
});

app.get('/api/mock-tests/questions', requireAuth, (req: AuthenticatedRequest, res) => {
  const category = String(req.query.category ?? 'Quantitative Aptitude');
  const difficulty = String(req.query.difficulty ?? 'All');

  let pool = MOCK_QUESTION_BANK.filter((q) => q.category === category);
  if (difficulty !== 'All') {
    const diffFiltered = pool.filter((q) => q.difficulty === difficulty);
    if (diffFiltered.length >= 2) {
      pool = diffFiltered;
    }
  }
  // If category has fewer than 4 items at that exact filter, top up with related items from same category or Company-Style without duplicating IDs
  if (pool.length < 4) {
    const extra = MOCK_QUESTION_BANK.filter(
      (q) => (q.category === category || q.category === 'Company-Style Placement Tests') && !pool.some((p) => p.id === q.id)
    );
    pool = [...pool, ...extra].slice(0, 5);
  }

  // Deterministic-free shuffle per attempt so retakes vary question order
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 5);
  res.json({
    category,
    difficulty,
    timeLimitSec: shuffled.length * 60,
    questions: shuffled.map(({ id, category: c, difficulty: d, topicTag, question, options }) => ({
      id,
      category: c,
      difficulty: d,
      topicTag,
      question,
      options,
    })),
  });
});

app.post('/api/mock-tests/submit', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const category = String(req.body?.category ?? 'Quantitative Aptitude');
  const difficulty = String(req.body?.difficulty ?? 'Intermediate');
  const timeTakenSec = Math.max(1, Number(req.body?.timeTakenSec ?? 60));
  const submittedAnswers = req.body?.answers as Array<{ id: string; selectedIndex: number }> | undefined;

  if (!Array.isArray(submittedAnswers) || submittedAnswers.length === 0) {
    res.status(400).json({ error: 'Please answer at least one question before submitting.' });
    return;
  }

  let correctCount = 0;
  const weakTopicsSet = new Set<string>();
  const detail = submittedAnswers.map((item) => {
    const q = MOCK_QUESTION_BANK.find((m) => m.id === item.id);
    if (!q) {
      return { id: item.id, isCorrect: false, explanation: 'Question unavailable', topicTag: 'General' };
    }
    const isCorrect = Number(item.selectedIndex) === q.correctIndex;
    if (isCorrect) {
      correctCount += 1;
    } else {
      weakTopicsSet.add(q.topicTag);
    }
    return {
      id: q.id,
      question: q.question,
      selectedIndex: item.selectedIndex,
      correctIndex: q.correctIndex,
      options: q.options,
      isCorrect,
      explanation: q.explanation,
      topicTag: q.topicTag,
    };
  });

  const total = submittedAnswers.length;
  const scorePercent = Math.round((correctCount / total) * 100);
  const weakTopics = Array.from(weakTopicsSet);

  db.prepare(`
    INSERT INTO mock_test_attempts (
      user_id, category, difficulty, total_questions, correct_count,
      score_percent, time_taken_sec, weak_topics, answers_detail
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    category,
    difficulty,
    total,
    correctCount,
    scorePercent,
    timeTakenSec,
    JSON.stringify(weakTopics),
    JSON.stringify(detail)
  );

  if (scorePercent < 60) {
    db.prepare(`
      INSERT INTO notifications (user_id, title, message, category)
      VALUES (?, ?, ?, 'assessment')
    `).run(
      userId,
      `Weak-Topic Alert: ${category}`,
      `Scored ${scorePercent}% on ${category}. Review ${weakTopics.join(', ') || 'core concepts'} in Learn & Upskill and retake.`
    );
  }

  recordReadinessSnapshot(userId);
  res.json({
    result: {
      category,
      difficulty,
      total,
      correctCount,
      scorePercent,
      timeTakenSec,
      weakTopics,
      detail,
    },
    ...buildTwinPayload(userId),
  });
});

// ================= MODULE 8: AI CAREER AGENT =================
app.get('/api/ai/history', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const messages = db
    .prepare('SELECT id, role, content, context_module, is_demo_fallback, created_at FROM ai_chat_messages WHERE user_id = ? ORDER BY id ASC')
    .all(userId);
  res.json({ messages });
});

app.post('/api/ai/chat', requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const message = String(req.body?.message ?? '').trim();
  const contextModule = String(req.body?.contextModule ?? 'general').trim();

  if (message.length < 2) {
    res.status(400).json({ error: 'Please enter a question or topic for your AI Career Mentor.' });
    return;
  }

  db.prepare('INSERT INTO ai_chat_messages (user_id, role, content, context_module, is_demo_fallback) VALUES (?, ?, ?, ?, 0)').run(
    userId,
    'user',
    message,
    contextModule
  );

  const aiResult = await generateCareerMentorReply(userId, message, contextModule);

  const info = db
    .prepare('INSERT INTO ai_chat_messages (user_id, role, content, context_module, is_demo_fallback) VALUES (?, ?, ?, ?, ?)')
    .run(userId, 'assistant', aiResult.reply, contextModule, aiResult.isDemoFallback ? 1 : 0);

  const messages = db
    .prepare('SELECT id, role, content, context_module, is_demo_fallback, created_at FROM ai_chat_messages WHERE user_id = ? ORDER BY id ASC')
    .all(userId);

  res.json({
    replyId: Number(info.lastInsertRowid),
    reply: aiResult.reply,
    isDemoFallback: aiResult.isDemoFallback,
    providerLabel: aiResult.providerLabel,
    messages,
  });
});

app.delete('/api/ai/history', requireAuth, (req: AuthenticatedRequest, res) => {
  db.prepare('DELETE FROM ai_chat_messages WHERE user_id = ?').run(req.user!.id);
  res.json({ ok: true, messages: [] });
});

// ================= NOTIFICATIONS =================
app.patch('/api/notifications/read-all', requireAuth, (req: AuthenticatedRequest, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user!.id);
  res.json(buildTwinPayload(req.user!.id));
});

// ================= VITE / STATIC SERVING =================
async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const distDir = path.resolve(process.cwd(), 'dist');

  if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
