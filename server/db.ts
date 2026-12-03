import Database from 'better-sqlite3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'careeros.db');
export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS student_profiles (
      user_id INTEGER PRIMARY KEY,
      full_name TEXT NOT NULL,
      avatar_url TEXT NOT NULL DEFAULT '/src/assets/images/avatar_student_default_1796311716880.jpg',
      college TEXT NOT NULL DEFAULT '',
      degree TEXT NOT NULL DEFAULT '',
      branch TEXT NOT NULL DEFAULT '',
      academic_year TEXT NOT NULL DEFAULT '1st Year',
      target_role TEXT NOT NULL DEFAULT 'Undecided (Exploring)',
      experience_level TEXT NOT NULL DEFAULT 'Beginner',
      daily_hours REAL NOT NULL DEFAULT 2,
      interests TEXT NOT NULL DEFAULT '[]',
      technical_skills TEXT NOT NULL DEFAULT '[]',
      baseline_skills TEXT NOT NULL DEFAULT '[]',
      soft_skills TEXT NOT NULL DEFAULT '[]',
      certifications TEXT NOT NULL DEFAULT '[]',
      achievements TEXT NOT NULL DEFAULT '[]',
      linkedin_url TEXT NOT NULL DEFAULT '',
      github_url TEXT NOT NULL DEFAULT '',
      portfolio_bio TEXT NOT NULL DEFAULT '',
      career_goal_clarity TEXT NOT NULL DEFAULT 'Exploring',
      learning_streak INTEGER NOT NULL DEFAULT 1,
      last_active_date TEXT NOT NULL DEFAULT (date('now')),
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS career_assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      interests_scores TEXT NOT NULL DEFAULT '{}',
      strengths TEXT NOT NULL DEFAULT '[]',
      weaknesses TEXT NOT NULL DEFAULT '[]',
      work_preferences TEXT NOT NULL DEFAULT '{}',
      aptitude_score INTEGER NOT NULL DEFAULT 0,
      tech_baseline_score INTEGER NOT NULL DEFAULT 0,
      recommended_paths TEXT NOT NULL DEFAULT '[]',
      selected_goal TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS roadmap_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      phase TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      action_steps TEXT NOT NULL DEFAULT '[]',
      skill_dependency TEXT NOT NULL DEFAULT '',
      due_date TEXT NOT NULL,
      estimated_hours REAL NOT NULL DEFAULT 2,
      status TEXT NOT NULL DEFAULT 'pending',
      milestone_type TEXT NOT NULL DEFAULT 'learning',
      order_index INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      track_id TEXT NOT NULL,
      topic_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'not_started',
      exercise_completed INTEGER NOT NULL DEFAULT 0,
      assignment_submitted INTEGER NOT NULL DEFAULT 0,
      assignment_notes TEXT NOT NULL DEFAULT '',
      quiz_score INTEGER NOT NULL DEFAULT 0,
      attempts INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, track_id, topic_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      level TEXT NOT NULL DEFAULT 'Beginner',
      domain TEXT NOT NULL DEFAULT 'Software Engineering',
      problem_statement TEXT NOT NULL DEFAULT '',
      objectives TEXT NOT NULL DEFAULT '[]',
      tech_stack TEXT NOT NULL DEFAULT '[]',
      prerequisites TEXT NOT NULL DEFAULT '[]',
      milestones TEXT NOT NULL DEFAULT '[]',
      github_url TEXT NOT NULL DEFAULT '',
      documentation_notes TEXT NOT NULL DEFAULT '',
      evaluation_feedback TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'planned',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS opportunity_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      opportunity_id TEXT NOT NULL,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Saved',
      deadline TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      applied_at TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, opportunity_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mock_test_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'Intermediate',
      total_questions INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      score_percent INTEGER NOT NULL,
      time_taken_sec INTEGER NOT NULL DEFAULT 0,
      weak_topics TEXT NOT NULL DEFAULT '[]',
      answers_detail TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS resume_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      template_style TEXT NOT NULL DEFAULT 'modern',
      summary TEXT NOT NULL DEFAULT '',
      target_role TEXT NOT NULL DEFAULT '',
      ats_score INTEGER NOT NULL DEFAULT 0,
      ats_feedback TEXT NOT NULL DEFAULT '[]',
      cover_letter TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS readiness_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      overall_score INTEGER NOT NULL,
      verified_score INTEGER NOT NULL,
      estimated_score INTEGER NOT NULL,
      breakdown TEXT NOT NULL DEFAULT '{}',
      recorded_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'milestone',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      context_module TEXT NOT NULL DEFAULT 'general',
      is_demo_fallback INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  seedDemoStudentIfNeeded();
}

function seedDemoStudentIfNeeded() {
  const demoEmail = 'demo@careeros.edu';
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(demoEmail) as { id: number } | undefined;
  if (existing) return;

  const insertUser = db.prepare('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)');
  const result = insertUser.run(demoEmail, hashPassword('DemoStudent2026!'), 'Ananya Sharma');
  const userId = Number(result.lastInsertRowid);

  const today = new Date();
  const fmt = (daysOffset: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + daysOffset);
    return d.toISOString().slice(0, 10);
  };

  db.prepare(`
    INSERT INTO student_profiles (
      user_id, full_name, avatar_url, college, degree, branch, academic_year,
      target_role, experience_level, daily_hours, interests, technical_skills, baseline_skills,
      soft_skills, certifications, achievements, linkedin_url, github_url, portfolio_bio,
      career_goal_clarity, learning_streak, onboarding_completed
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    'Ananya Sharma',
    '/src/assets/images/avatar_student_default_1796311716880.jpg',
    'National Institute of Technology',
    'B.Tech',
    'Computer Science & Engineering',
    '3rd Year',
    'Full-Stack Software Engineer',
    'Intermediate',
    2.5,
    JSON.stringify(['Web Systems', 'Distributed Backend', 'AI Applications', 'Problem Solving']),
    JSON.stringify([
      { name: 'Python', level: 'Intermediate', verified: true, source: 'Academy & Mock Test' },
      { name: 'HTML/CSS/JavaScript', level: 'Intermediate', verified: true, source: 'Academy' },
      { name: 'Data Structures & Algorithms', level: 'Beginner', verified: false, source: 'Self-reported' },
      { name: 'SQL & Databases', level: 'Beginner', verified: true, source: 'Academy' },
      { name: 'Git & GitHub', level: 'Intermediate', verified: false, source: 'Project Practice' },
      { name: 'Communication', level: 'Intermediate', verified: false, source: 'Self-reported' }
    ]),
    JSON.stringify([
      { name: 'Python', level: 'Beginner' },
      { name: 'HTML/CSS/JavaScript', level: 'Beginner' },
      { name: 'Data Structures & Algorithms', level: 'Missing' },
      { name: 'SQL & Databases', level: 'Missing' },
      { name: 'Git & GitHub', level: 'Missing' }
    ]),
    JSON.stringify(['Technical Writing', 'Structured Problem Solving', 'Team Collaboration']),
    JSON.stringify([
      { title: 'Python Foundations Verified Track', issuer: 'CareerOS Academy', year: '2026', credentialUrl: '' },
      { title: 'Responsive Web Design Foundations', issuer: 'freeCodeCamp', year: '2025', credentialUrl: 'https://www.freecodecamp.org' }
    ]),
    JSON.stringify(['Top 15% in Campus Hackathon 2025', 'Completed 2 Full-Stack Mini-Builds']),
    'https://linkedin.com/in/ananya-sharma-sample',
    'https://github.com/ananya-sharma-sample',
    '3rd-year CSE student building full-stack web applications and practicing algorithms for 2027 software engineering internships.',
    'Focused',
    7,
    1
  );

  db.prepare(`
    INSERT INTO career_assessments (
      user_id, interests_scores, strengths, weaknesses, work_preferences,
      aptitude_score, tech_baseline_score, recommended_paths, selected_goal
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    JSON.stringify({ SoftwareEngineering: 88, AI_ML: 74, DataScience: 68, Cybersecurity: 52, Product: 64 }),
    JSON.stringify(['Structured analytical thinking', 'User-centric product intuition', 'Consistent practice habits']),
    JSON.stringify(['Graph & DP algorithms', 'System design & DBMS indexing', 'Timed quantitative aptitude speed']),
    JSON.stringify({ workStyle: 'Collaborative product teams', problemType: 'Building end-to-end systems', learningStyle: 'Project-first with guided feedback' }),
    76,
    72,
    JSON.stringify([
      { role: 'Full-Stack Software Engineer', match: 91, reason: 'Strong fit with web foundations, Python logic, and end-to-end product building.' },
      { role: 'AI Application Engineer', match: 82, reason: 'Combines your Python and web skills with applied LLM orchestration.' },
      { role: 'Backend & Cloud Engineer', match: 77, reason: 'Matches your database interest once Computer Networks and OS are strengthened.' }
    ]),
    'Full-Stack Software Engineer'
  );

  const insertRoadmap = db.prepare(`
    INSERT INTO roadmap_items (user_id, phase, title, description, action_steps, skill_dependency, due_date, estimated_hours, status, milestone_type, order_index, completed_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertRoadmap.run(userId, 'Monthly', 'Master Core Data Structures & Complexity', 'Build strong mastery over arrays, hashing, recursion, stacks, queues, and trees for internship coding rounds.', JSON.stringify(['Complete DSA Arrays & Hashing lesson', 'Solve 12 timed pattern exercises', 'Pass DSA Intermediate Mock Test (>=70%)']), 'Python / C++ Basics', fmt(-2), 8, 'missed', 'learning', 1, null);
  insertRoadmap.run(userId, 'Weekly', 'SQL Joins, Indexing & Normalization Lab', 'Learn relational schema design, inner/left joins, and query optimization in DBMS & SQL.', JSON.stringify(['Read DBMS & SQL Module 1', 'Complete Schema Normalization Assignment', 'Score >=70% on SQL Quiz']), 'Programming Basics', fmt(2), 3, 'in_progress', 'learning', 2, null);
  insertRoadmap.run(userId, 'Daily', 'Complete Git Branching & PR Workflow Practice', 'Practice feature branching, clean commit messages, and resolving merge conflicts before publishing your portfolio project.', JSON.stringify(['Review Git & GitHub Track', 'Practice rebase vs merge checklist', 'Push README documentation to repository']), 'None', fmt(1), 1.5, 'pending', 'learning', 3, null);
  insertRoadmap.run(userId, 'Weekly', 'Build Campus Study Group Scheduler Project', 'Ship an intermediate full-stack web app with authentication, SQLite persistence, and documented API endpoints.', JSON.stringify(['Define problem statement & database schema', 'Implement backend endpoints', 'Write architecture README & add GitHub link']), 'HTML/CSS/JS + SQL', fmt(7), 10, 'in_progress', 'project', 4, null);
  insertRoadmap.run(userId, 'Long-Term', 'Summer 2027 SWE Internship Readiness Gate', 'Achieve 75+ Career Readiness Score, complete 2 documented projects, and pass 3 company-style placement tests.', JSON.stringify(['Reach 75+ Career Readiness Score', 'Finalize ATS-reviewed resume', 'Apply to 10 verified target internships']), 'DSA + Web Dev + Projects', fmt(45), 25, 'pending', 'application', 5, null);
  insertRoadmap.run(userId, 'Monthly', 'HTML, CSS & JavaScript Foundations', 'Build semantic accessible interfaces and async browser state management.', JSON.stringify(['Complete Web Foundations exercises', 'Pass JS DOM & Async quiz']), 'None', fmt(-10), 6, 'completed', 'learning', 0, fmt(-8));

  const insertLesson = db.prepare(`
    INSERT INTO lesson_progress (user_id, track_id, topic_id, status, exercise_completed, assignment_submitted, assignment_notes, quiz_score, attempts, completed_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertLesson.run(userId, 'python', 'python-core', 'completed', 1, 1, 'Implemented CLI gradebook analyzer with dictionaries and file I/O.', 85, 1, fmt(-12));
  insertLesson.run(userId, 'html-css-js', 'web-foundations', 'completed', 1, 1, 'Built responsive Flexbox/Grid portfolio layout with form validation.', 90, 1, fmt(-8));
  insertLesson.run(userId, 'sql-dbms', 'sql-queries', 'in_progress', 1, 0, '', 60, 1, null);
  insertLesson.run(userId, 'dsa', 'dsa-arrays-hashing', 'in_progress', 0, 0, '', 45, 1, null);

  db.prepare(`
    INSERT INTO projects (user_id, title, level, domain, problem_statement, objectives, tech_stack, prerequisites, milestones, github_url, documentation_notes, evaluation_feedback, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    'Campus Study Room & Peer Slot Coordinator',
    'Intermediate',
    'Full-Stack Web Engineering',
    'Students struggle to find available quiet study rooms and coordinate peer study sessions across department blocks during exam weeks.',
    JSON.stringify(['Provide live room availability slots with conflict prevention', 'Support peer study group RSVPs with role tags', 'Persist bookings reliably in a relational SQL database']),
    JSON.stringify(['React', 'TypeScript', 'Express', 'SQLite', 'Tailwind CSS']),
    JSON.stringify(['HTML/CSS/JS DOM & Fetch', 'Relational tables & foreign keys', 'REST API status codes']),
    JSON.stringify([
      { title: 'Design ER schema for rooms, slots, and study groups', done: true },
      { title: 'Build REST endpoints with overlap validation', done: true },
      { title: 'Implement responsive booking calendar & filter UI', done: false },
      { title: 'Write architecture README with API docs and screenshots', done: false }
    ]),
    'https://github.com/ananya-sharma-sample/study-slot-coordinator',
    'Built REST backend with SQLite transaction checks to prevent double booking.',
    'Strong real-world problem framing and clean database design. Next improvement: add unit tests for slot-conflict edge cases and document deployment steps in README.',
    'in_progress'
  );

  db.prepare(`
    INSERT INTO projects (user_id, title, level, domain, problem_statement, objectives, tech_stack, prerequisites, milestones, github_url, documentation_notes, evaluation_feedback, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    'CLI Expense & Budget Anomaly Tracker',
    'Beginner',
    'Python & Data Processing',
    'First-year hostel students often overspend mid-semester without visibility into recurring category spikes.',
    JSON.stringify(['Parse CSV expense logs and classify spending categories', 'Flag weekly budget threshold anomalies', 'Export clean monthly summary report']),
    JSON.stringify(['Python 3', 'CSV Module', 'Pytest']),
    JSON.stringify(['Python functions & dictionaries', 'File I/O']),
    JSON.stringify([
      { title: 'Implement CSV parser with malformed-row handling', done: true },
      { title: 'Add category aggregation and threshold alert logic', done: true },
      { title: 'Write 6 automated pytest checks and README', done: true }
    ]),
    'https://github.com/ananya-sharma-sample/cli-budget-tracker',
    'Includes sample CSV dataset, CLI flags, and automated pytest suite.',
    'Complete beginner project with clear scope, clean error handling, and verifiable tests.',
    'completed'
  );

  db.prepare(`
    INSERT INTO opportunity_applications (user_id, opportunity_id, title, company, type, status, deadline, notes, applied_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(userId, 'sample-swe-intern-1', 'Software Engineering Intern (Sample Demo)', 'Meridian Cloud Systems [Sample]', 'Internship', 'Preparing', fmt(18), 'Updating resume with Study Room Coordinator project and practicing DSA arrays.', null);

  db.prepare(`
    INSERT INTO mock_test_attempts (user_id, category, difficulty, total_questions, correct_count, score_percent, time_taken_sec, weak_topics, answers_detail)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(userId, 'Python', 'Intermediate', 5, 4, 80, 210, JSON.stringify(['Generators & Iterators']), JSON.stringify([]));
  db.prepare(`
    INSERT INTO mock_test_attempts (user_id, category, difficulty, total_questions, correct_count, score_percent, time_taken_sec, weak_topics, answers_detail)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(userId, 'DSA', 'Beginner', 5, 2, 40, 290, JSON.stringify(['Time Complexity', 'Hash Maps']), JSON.stringify([]));
  db.prepare(`
    INSERT INTO mock_test_attempts (user_id, category, difficulty, total_questions, correct_count, score_percent, time_taken_sec, weak_topics, answers_detail)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(userId, 'Quantitative Aptitude', 'Beginner', 5, 4, 80, 240, JSON.stringify(['Permutations']), JSON.stringify([]));

  db.prepare(`
    INSERT INTO resume_documents (user_id, template_style, summary, target_role, ats_score, ats_feedback, cover_letter)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    'modern',
    '3rd-year Computer Science undergraduate with verified foundations in Python, JavaScript, and relational SQL. Built a conflict-free Campus Study Room Coordinator and automated CLI Budget Tracker with unit tests.',
    'Full-Stack Software Engineer',
    74,
    JSON.stringify([
      'Add quantified performance metrics to Study Room Coordinator (e.g., latency or test coverage).',
      'Include Data Structures & Algorithms verified coursework once intermediate quiz is completed.',
      'Ensure GitHub repository READMEs include architecture diagrams and setup steps.'
    ]),
    'Dear Hiring Team,\n\nI am writing to apply for the Software Engineering Intern role. As a 3rd-year B.Tech Computer Science student, I have built full-stack applications using TypeScript, React, Express, and SQLite, alongside Python tooling tested with pytest.\n\nSincerely,\nAnanya Sharma'
  );

  const histStmt = db.prepare(`
    INSERT INTO readiness_history (user_id, overall_score, verified_score, estimated_score, breakdown, recorded_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  histStmt.run(userId, 34, 22, 46, JSON.stringify({ technical: 35, programming: 40, aptitude: 30, communication: 35, projects: 20, certifications: 25, resume: 40, interview: 20, internship: 25 }), fmt(-28));
  histStmt.run(userId, 45, 34, 56, JSON.stringify({ technical: 45, programming: 52, aptitude: 45, communication: 42, projects: 35, certifications: 40, resume: 50, interview: 30, internship: 35 }), fmt(-14));
  histStmt.run(userId, 56, 48, 64, JSON.stringify({ technical: 58, programming: 62, aptitude: 64, communication: 50, projects: 55, certifications: 55, resume: 65, interview: 42, internship: 48 }), fmt(-7));
  histStmt.run(userId, 63, 55, 71, JSON.stringify({ technical: 64, programming: 68, aptitude: 76, communication: 55, projects: 66, certifications: 60, resume: 74, interview: 52, internship: 54 }), fmt(0));

  const notifStmt = db.prepare(`
    INSERT INTO notifications (user_id, title, message, category, is_read)
    VALUES (?, ?, ?, ?, ?)
  `);
  notifStmt.run(userId, 'Missed Milestone Detected', 'Your "Master Core Data Structures & Complexity" milestone passed its due date. Open Roadmap to activate Career Recovery Engine.', 'recovery', 0);
  notifStmt.run(userId, 'DSA Weak-Topic Alert', 'Your recent DSA Beginner mock test scored 40% (weak areas: Time Complexity, Hash Maps). Recommended next: DSA Arrays & Hashing lesson.', 'assessment', 0);
  notifStmt.run(userId, 'Sample Internship Deadline in 18 Days', 'Software Engineering Intern (Sample Demo) is in Preparing state. Complete your Study Room Coordinator project before applying.', 'opportunity', 0);

  db.prepare(`
    INSERT INTO ai_chat_messages (user_id, role, content, context_module, is_demo_fallback)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    userId,
    'assistant',
    'Welcome back, Ananya. Based on your Career Digital Twin, your Career Readiness Score is 63/100 (55 verified / 71 estimated). Your highest-leverage priority right now is recovering your missed DSA Arrays & Hashing milestone so your upcoming Full-Stack SWE internship applications are backed by verified algorithm skills. How can I help you today?',
    'dashboard',
    0
  );
}
