import { db } from './db.ts';
import { CAREER_PATHS } from './data.ts';
import { LEARNING_TRACKS } from './curriculum.ts';

export interface SkillItem {
  name: string;
  level: 'Missing' | 'Beginner' | 'Intermediate' | 'Advanced';
  verified?: boolean;
  source?: string;
}

const LEVEL_RANK: Record<string, number> = {
  Missing: 0,
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getFullStudentSnapshot(userId: number) {
  const profile = db.prepare('SELECT * FROM student_profiles WHERE user_id = ?').get(userId) as Record<string, any> | undefined;
  const user = db.prepare('SELECT id, email, name, created_at FROM users WHERE id = ?').get(userId) as Record<string, any> | undefined;
  const assessments = db.prepare('SELECT * FROM career_assessments WHERE user_id = ? ORDER BY id DESC').all(userId) as Record<string, any>[];
  const roadmap = db.prepare('SELECT * FROM roadmap_items WHERE user_id = ? ORDER BY order_index ASC, id ASC').all(userId) as Record<string, any>[];
  const lessons = db.prepare('SELECT * FROM lesson_progress WHERE user_id = ?').all(userId) as Record<string, any>[];
  const projects = db.prepare('SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC').all(userId) as Record<string, any>[];
  const applications = db.prepare('SELECT * FROM opportunity_applications WHERE user_id = ? ORDER BY updated_at DESC').all(userId) as Record<string, any>[];
  const mockTests = db.prepare('SELECT * FROM mock_test_attempts WHERE user_id = ? ORDER BY id DESC').all(userId) as Record<string, any>[];
  const resume = db.prepare('SELECT * FROM resume_documents WHERE user_id = ?').get(userId) as Record<string, any> | undefined;
  const history = db.prepare('SELECT * FROM readiness_history WHERE user_id = ? ORDER BY id ASC').all(userId) as Record<string, any>[];
  const notifications = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 20').all(userId) as Record<string, any>[];

  const parsedProfile: (Record<string, any> & {
    interests: string[];
    technical_skills: SkillItem[];
    baseline_skills: SkillItem[];
    soft_skills: string[];
    certifications: any[];
    achievements: string[];
  }) | null = profile
    ? {
        ...profile,
        interests: safeJsonParse<string[]>(profile.interests, []),
        technical_skills: safeJsonParse<SkillItem[]>(profile.technical_skills, []),
        baseline_skills: safeJsonParse<SkillItem[]>(profile.baseline_skills, []),
        soft_skills: safeJsonParse<string[]>(profile.soft_skills, []),
        certifications: safeJsonParse<any[]>(profile.certifications, []),
        achievements: safeJsonParse<string[]>(profile.achievements, []),
      }
    : null;

  const parsedAssessment: (Record<string, any> & {
    interests_scores: Record<string, any>;
    strengths: string[];
    weaknesses: string[];
    work_preferences: Record<string, any>;
    recommended_paths: any[];
  }) | null = assessments[0]
    ? {
        ...assessments[0],
        interests_scores: safeJsonParse(assessments[0].interests_scores, {}),
        strengths: safeJsonParse<string[]>(assessments[0].strengths, []),
        weaknesses: safeJsonParse<string[]>(assessments[0].weaknesses, []),
        work_preferences: safeJsonParse(assessments[0].work_preferences, {}),
        recommended_paths: safeJsonParse<any[]>(assessments[0].recommended_paths, []),
      }
    : null;

  const parsedRoadmap: Array<Record<string, any> & { action_steps: string[] }> = roadmap.map((r) => ({
    ...r,
    action_steps: safeJsonParse<string[]>(r.action_steps, []),
  }));

  const parsedProjects: Array<Record<string, any> & {
    objectives: string[];
    tech_stack: string[];
    prerequisites: string[];
    milestones: { title: string; done: boolean }[];
  }> = projects.map((p) => ({
    ...p,
    objectives: safeJsonParse<string[]>(p.objectives, []),
    tech_stack: safeJsonParse<string[]>(p.tech_stack, []),
    prerequisites: safeJsonParse<string[]>(p.prerequisites, []),
    milestones: safeJsonParse<{ title: string; done: boolean }[]>(p.milestones, []),
  }));

  const parsedMockTests: Array<Record<string, any> & {
    weak_topics: string[];
    answers_detail: any[];
  }> = mockTests.map((t) => ({
    ...t,
    weak_topics: safeJsonParse<string[]>(t.weak_topics, []),
    answers_detail: safeJsonParse<any[]>(t.answers_detail, []),
  }));

  const parsedResume: (Record<string, any> & { ats_feedback: string[] }) | null = resume
    ? {
        ...resume,
        ats_feedback: safeJsonParse<string[]>(resume.ats_feedback, []),
      }
    : null;

  return {
    user,
    profile: parsedProfile,
    latestAssessment: parsedAssessment,
    roadmap: parsedRoadmap,
    lessons,
    projects: parsedProjects,
    applications,
    mockTests: parsedMockTests,
    resume: parsedResume,
    history: history.map((h) => ({ ...h, breakdown: safeJsonParse(h.breakdown, {}) })),
    notifications,
  };
}

export function computeSkillGaps(snapshot: ReturnType<typeof getFullStudentSnapshot>) {
  const targetRoleTitle = snapshot.profile?.target_role || 'Full-Stack Software Engineer';
  const careerPath =
    CAREER_PATHS.find((p) => p.title.toLowerCase() === targetRoleTitle.toLowerCase()) || CAREER_PATHS[0];

  const profileSkills = snapshot.profile?.technical_skills || [];
  const baselineSkills = snapshot.profile?.baseline_skills || [];
  const completedLessons = snapshot.lessons.filter((l) => l.status === 'completed');
  const mockTests = snapshot.mockTests;

  const gaps = careerPath.requiredSkills.map((req) => {
    const matchedProfile = profileSkills.find(
      (s) => s.name.toLowerCase().includes(req.skill.toLowerCase()) || req.skill.toLowerCase().includes(s.name.toLowerCase())
    );
    const matchedBaseline = baselineSkills.find(
      (s) => s.name.toLowerCase().includes(req.skill.toLowerCase()) || req.skill.toLowerCase().includes(s.name.toLowerCase())
    );
    const trackCompleted = completedLessons.some((l) => l.track_id === req.recommendedTrackId);
    const relevantTests = mockTests.filter(
      (t) =>
        t.category.toLowerCase().includes(req.skill.toLowerCase().split(' ')[0]) ||
        req.recommendedTrackName.toLowerCase().includes(t.category.toLowerCase())
    );
    const bestTestScore = relevantTests.length > 0 ? Math.max(...relevantTests.map((t) => t.score_percent)) : 0;

    let currentLevel: 'Missing' | 'Beginner' | 'Intermediate' | 'Advanced' = matchedProfile?.level || 'Missing';
    let verified = Boolean(matchedProfile?.verified);

    if (trackCompleted && LEVEL_RANK[currentLevel] < 2) {
      currentLevel = 'Intermediate';
      verified = true;
    }
    if (bestTestScore >= 80 && LEVEL_RANK[currentLevel] < 2) {
      currentLevel = 'Intermediate';
      verified = true;
    }

    const currentRank = LEVEL_RANK[currentLevel] ?? 0;
    const targetRank = LEVEL_RANK[req.targetLevel] ?? 2;
    const baselineLevel = matchedBaseline?.level || 'Missing';
    const baselineRank = LEVEL_RANK[baselineLevel] ?? 0;

    const gapSize = Math.max(0, targetRank - currentRank);
    const status = gapSize === 0 ? 'On Target' : currentRank === 0 ? 'Missing Skill' : 'Needs Upskilling';

    return {
      skill: req.skill,
      baselineLevel,
      baselineRank,
      currentLevel,
      currentRank,
      targetLevel: req.targetLevel,
      targetRank,
      verified,
      gapSize,
      status,
      whyItMatters: req.whyItMatters,
      recommendedTrackId: req.recommendedTrackId,
      recommendedTrackName: req.recommendedTrackName,
    };
  });

  const onTargetCount = gaps.filter((g) => g.gapSize === 0).length;
  const criticalGaps = gaps.filter((g) => g.gapSize > 0).sort((a, b) => b.gapSize - a.gapSize);

  return {
    targetRole: careerPath.title,
    readinessMatchPercent: Math.round((onTargetCount / Math.max(1, gaps.length)) * 100),
    gaps,
    criticalGaps,
  };
}

export function computeReadinessScore(snapshot: ReturnType<typeof getFullStudentSnapshot>) {
  const profile = snapshot.profile;
  const lessons = snapshot.lessons;
  const completedLessons = lessons.filter((l) => l.status === 'completed');
  const inProgressLessons = lessons.filter((l) => l.status === 'in_progress');
  const projects = snapshot.projects;
  const mockTests = snapshot.mockTests;
  const roadmap = snapshot.roadmap;
  const apps = snapshot.applications;

  // 1. Technical Skills (0-100)
  const techSkills = profile?.technical_skills || [];
  const verifiedTechCount = techSkills.filter((s) => s.verified).length;
  const techVerifiedScore = Math.min(100, verifiedTechCount * 22 + completedLessons.length * 14);
  const techEstimatedScore = Math.min(100, techSkills.length * 15 + inProgressLessons.length * 10);

  // 2. Programming Knowledge (0-100)
  const progTracks = ['c-programming', 'cpp', 'python', 'java', 'dsa', 'html-css-js', 'web-dev'];
  const progCompleted = completedLessons.filter((l) => progTracks.includes(l.track_id)).length;
  const progTests = mockTests.filter((t) => ['C Programming', 'Python', 'Java', 'DSA', 'Coding Challenges'].includes(t.category));
  const avgProgTest = progTests.length ? progTests.reduce((acc, t) => acc + t.score_percent, 0) / progTests.length : 0;
  const programmingVerified = Math.min(100, Math.round(progCompleted * 22 + avgProgTest * 0.5));
  const programmingEstimated = Math.min(100, programmingVerified + (profile?.experience_level === 'Advanced' ? 25 : profile?.experience_level === 'Intermediate' ? 15 : 5));

  // 3. Aptitude & Reasoning (0-100)
  const aptTests = mockTests.filter((t) => ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability'].includes(t.category));
  const avgApt = aptTests.length ? Math.round(aptTests.reduce((acc, t) => acc + t.score_percent, 0) / aptTests.length) : 0;
  const discoveryApt = snapshot.latestAssessment?.aptitude_score || 0;
  const aptitudeVerified = aptTests.length ? avgApt : Math.round(discoveryApt * 0.7);
  const aptitudeEstimated = Math.max(aptitudeVerified, discoveryApt);

  // 4. Communication (0-100)
  const commLessonDone = completedLessons.some((l) => l.track_id === 'communication-soft-skills');
  const verbalTests = mockTests.filter((t) => t.category === 'Verbal Ability');
  const avgVerbal = verbalTests.length ? verbalTests[0].score_percent : 0;
  const softCount = profile?.soft_skills?.length || 0;
  const commVerified = Math.min(100, (commLessonDone ? 55 : 0) + Math.round(avgVerbal * 0.45));
  const commEstimated = Math.min(100, commVerified + softCount * 14);

  // 5. Projects & Practical Experience (0-100)
  const completedProjects = projects.filter((p) => p.status === 'completed');
  const githubProjects = projects.filter((p) => p.github_url && p.github_url.trim().length > 8);
  const totalMilestones = projects.reduce((acc, p) => acc + p.milestones.length, 0);
  const doneMilestones = projects.reduce((acc, p) => acc + p.milestones.filter((m) => m.done).length, 0);
  const milestoneRatio = totalMilestones ? (doneMilestones / totalMilestones) * 40 : 0;
  const projectsVerified = Math.min(100, Math.round(completedProjects.length * 32 + githubProjects.length * 14 + milestoneRatio));
  const projectsEstimated = Math.min(100, projectsVerified + projects.length * 12);

  // 6. Certifications (0-100)
  const certCount = profile?.certifications?.length || 0;
  const certVerified = Math.min(100, completedLessons.length * 18 + (certCount > 0 ? 20 : 0));
  const certEstimated = Math.min(100, certCount * 30 + completedLessons.length * 12);

  // 7. Resume & Professional Profile (0-100)
  let profileCompleteness = 0;
  if (profile?.full_name) profileCompleteness += 15;
  if (profile?.college && profile?.degree) profileCompleteness += 20;
  if (profile?.linkedin_url) profileCompleteness += 15;
  if (profile?.github_url) profileCompleteness += 15;
  if ((profile?.technical_skills?.length || 0) >= 3) profileCompleteness += 15;
  if (snapshot.resume?.summary) profileCompleteness += 20;
  const atsScore = snapshot.resume?.ats_score || 0;
  const resumeVerified = Math.round(profileCompleteness * 0.55 + atsScore * 0.45);
  const resumeEstimated = Math.max(resumeVerified, profileCompleteness);

  // 8. Interview Preparation (0-100)
  const companyTests = mockTests.filter((t) => ['Company-Style Placement Tests', 'Technical MCQs', 'DSA', 'DBMS', 'Operating Systems', 'Computer Networks'].includes(t.category));
  const avgInterviewTest = companyTests.length ? companyTests.reduce((acc, t) => acc + t.score_percent, 0) / companyTests.length : 0;
  const interviewVerified = Math.min(100, Math.round(companyTests.length * 15 + avgInterviewTest * 0.55));
  const interviewEstimated = Math.min(100, interviewVerified + (snapshot.resume?.cover_letter ? 15 : 0));

  // 9. Internship & Job Readiness (0-100)
  const completedRoadmap = roadmap.filter((r) => r.status === 'completed').length;
  const roadmapRatio = roadmap.length ? (completedRoadmap / roadmap.length) * 50 : 0;
  const activeApps = apps.filter((a) => ['Preparing', 'Applied', 'Interviewing', 'Offer'].includes(a.status)).length;
  const internshipVerified = Math.min(100, Math.round(roadmapRatio + activeApps * 18));
  const internshipEstimated = Math.min(100, internshipVerified + apps.length * 10);

  const weights = {
    technical: 0.15,
    programming: 0.15,
    aptitude: 0.10,
    communication: 0.10,
    projects: 0.15,
    certifications: 0.05,
    resume: 0.10,
    interview: 0.10,
    internship: 0.10,
  };

  const categories = [
    { key: 'technical', label: 'Technical Skills', verified: techVerifiedScore, estimated: techEstimatedScore, weight: 15 },
    { key: 'programming', label: 'Programming Knowledge', verified: programmingVerified, estimated: programmingEstimated, weight: 15 },
    { key: 'aptitude', label: 'Aptitude & Reasoning', verified: aptitudeVerified, estimated: aptitudeEstimated, weight: 10 },
    { key: 'communication', label: 'Communication', verified: commVerified, estimated: commEstimated, weight: 10 },
    { key: 'projects', label: 'Projects & Practical Exp.', verified: projectsVerified, estimated: projectsEstimated, weight: 15 },
    { key: 'certifications', label: 'Certifications', verified: certVerified, estimated: certEstimated, weight: 5 },
    { key: 'resume', label: 'Resume & Profile', verified: resumeVerified, estimated: resumeEstimated, weight: 10 },
    { key: 'interview', label: 'Interview Preparation', verified: interviewVerified, estimated: interviewEstimated, weight: 10 },
    { key: 'internship', label: 'Internship & Job Readiness', verified: internshipVerified, estimated: internshipEstimated, weight: 10 },
  ];

  const verifiedScore = Math.round(
    categories.reduce((sum, c) => sum + c.verified * (c.weight / 100), 0)
  );
  const estimatedScore = Math.round(
    categories.reduce((sum, c) => sum + Math.max(c.verified, c.estimated) * (c.weight / 100), 0)
  );
  const overallScore = Math.round(verifiedScore * 0.65 + estimatedScore * 0.35);

  const sortedByScore = [...categories].sort((a, b) => b.verified - a.verified);
  const strengths = sortedByScore.slice(0, 3).filter((c) => c.verified >= 40).map((c) => `${c.label} (${c.verified}/100 verified)`);
  const weaknesses = [...categories]
    .sort((a, b) => a.verified - b.verified)
    .slice(0, 3)
    .map((c) => `${c.label} (${c.verified}/100 verified)`);

  const improvementSuggestions = [...categories]
    .sort((a, b) => a.verified - b.verified)
    .slice(0, 3)
    .map((c) => {
      if (c.key === 'programming' || c.key === 'technical') return 'Complete your next Learn & Upskill module quiz (>=60%) and assignment to convert self-reported skills into verified readiness.';
      if (c.key === 'projects') return 'Complete remaining project milestones and attach a documented GitHub repository URL.';
      if (c.key === 'aptitude') return 'Take a timed Quantitative or Logical Reasoning mock test to establish a verified score.';
      if (c.key === 'communication') return 'Complete the Communication & STAR Storytelling track and practice verbal ability questions.';
      if (c.key === 'interview') return 'Attempt a Company-Style Placement or Core CS (DBMS/OS/CN) mock test.';
      if (c.key === 'resume') return 'Fill out your LinkedIn, GitHub, and run the ATS Resume Analyzer in Professional Identity.';
      return 'Update your roadmap milestones and track at least one target internship application.';
    });

  return {
    overallScore,
    verifiedScore,
    estimatedScore,
    weights,
    categories: categories.map((c) => ({
      ...c,
      score: Math.round(c.verified * 0.65 + Math.max(c.verified, c.estimated) * 0.35),
    })),
    strengths: strengths.length ? strengths : ['Complete your first assessment or lesson quiz to establish verified strengths.'],
    weaknesses,
    improvementSuggestions,
  };
}

export function computeNextBestAction(
  snapshot: ReturnType<typeof getFullStudentSnapshot>,
  skillGaps: ReturnType<typeof computeSkillGaps>
) {
  const missedTasks = snapshot.roadmap.filter((r) => r.status === 'missed' || (r.status !== 'completed' && r.due_date < new Date().toISOString().slice(0, 10)));
  const weakTests = snapshot.mockTests.filter((t) => t.score_percent < 60);
  const inProgressLesson = snapshot.lessons.find((l) => l.status === 'in_progress');
  const incompleteProject = snapshot.projects.find((p) => p.status !== 'completed');

  const candidates: Array<{
    id: string;
    priority: number;
    title: string;
    moduleTarget: string;
    actionLabel: string;
    whyRecommended: string;
    urgency: 'High' | 'Medium' | 'Normal';
  }> = [];

  if (!snapshot.latestAssessment) {
    candidates.push({
      id: 'nba-discover',
      priority: 100,
      title: 'Complete Your Career Discovery Assessment',
      moduleTarget: 'discover',
      actionLabel: 'Start Discovery Assessment',
      whyRecommended: 'Your Career Digital Twin needs your baseline interests, strengths, and aptitude data to tailor your roadmap and skill gap matrix.',
      urgency: 'High',
    });
  }

  if (missedTasks.length > 0) {
    candidates.push({
      id: 'nba-recovery',
      priority: 95,
      title: `Recover Missed Milestone: ${missedTasks[0].title}`,
      moduleTarget: 'roadmap',
      actionLabel: 'Activate Career Recovery',
      whyRecommended: `You have ${missedTasks.length} overdue roadmap task(s). Rescheduling realistically preserves your streak and prevents backlog burnout.`,
      urgency: 'High',
    });
  }

  if (weakTests.length > 0) {
    const wt = weakTests[0];
    candidates.push({
      id: 'nba-weak-test',
      priority: 90,
      title: `Strengthen Weak Subject: ${wt.category} (${wt.score_percent}%)`,
      moduleTarget: 'learn',
      actionLabel: 'Open Guided Lesson',
      whyRecommended: `Your recent ${wt.category} mock test scored ${wt.score_percent}% (weak areas: ${wt.weak_topics.join(', ') || 'core concepts'}). Fixing this directly boosts your Verified Readiness.`,
      urgency: 'High',
    });
  }

  if (skillGaps.criticalGaps.length > 0) {
    const topGap = skillGaps.criticalGaps[0];
    candidates.push({
      id: 'nba-skill-gap',
      priority: 85,
      title: `Close Top Skill Gap: ${topGap.skill}`,
      moduleTarget: 'learn',
      actionLabel: `Learn ${topGap.recommendedTrackName}`,
      whyRecommended: `${topGap.skill} is currently ${topGap.currentLevel} vs ${topGap.targetLevel} required for ${skillGaps.targetRole}. ${topGap.whyItMatters}`,
      urgency: 'Medium',
    });
  }

  if (inProgressLesson) {
    const topicMeta = LEARNING_TRACKS.find((t) => t.trackId === inProgressLesson.track_id);
    candidates.push({
      id: 'nba-finish-lesson',
      priority: 80,
      title: `Finish In-Progress Lesson: ${topicMeta?.title || inProgressLesson.track_id}`,
      moduleTarget: 'learn',
      actionLabel: 'Resume Lesson',
      whyRecommended: 'Completing the exercise, assignment, and >=60% quiz unlocks verified skill credit on your Career Readiness Score.',
      urgency: 'Medium',
    });
  }

  if (incompleteProject) {
    const nextMilestone = incompleteProject.milestones.find((m) => !m.done);
    candidates.push({
      id: 'nba-project',
      priority: 75,
      title: `Advance Project: ${incompleteProject.title}`,
      moduleTarget: 'build',
      actionLabel: 'Update Project Milestones',
      whyRecommended: nextMilestone
        ? `Next milestone ready: "${nextMilestone.title}". Documented GitHub projects raise internship shortlisting odds dramatically.`
        : 'Mark your completed project and attach your GitHub repository link.',
      urgency: 'Medium',
    });
  }

  if (!snapshot.resume || snapshot.resume.ats_score < 70) {
    candidates.push({
      id: 'nba-resume',
      priority: 70,
      title: 'Build & Run ATS Check on Your Resume',
      moduleTarget: 'identity',
      actionLabel: 'Open Resume Builder',
      whyRecommended: 'Connecting your verified skills and projects into an ATS-checked 1-page resume prepares you to apply immediately.',
      urgency: 'Normal',
    });
  }

  candidates.sort((a, b) => b.priority - a.priority);

  const primaryAction = candidates[0] || {
    id: 'nba-mock',
    priority: 60,
    title: 'Take a Timed Company-Style Mock Test',
    moduleTarget: 'placements',
    actionLabel: 'Launch Mock Test',
    whyRecommended: 'Your core foundations are on track. Validate your speed and accuracy under timed placement conditions.',
    urgency: 'Normal' as const,
  };

  const dailyPriorities = snapshot.roadmap
    .filter((r) => r.status !== 'completed')
    .slice(0, 3)
    .map((r) => ({ id: r.id, title: r.title, phase: r.phase, dueDate: r.due_date, status: r.status }));

  const weeklyPriorities = candidates.slice(0, 3).map((c) => ({
    id: c.id,
    title: c.title,
    moduleTarget: c.moduleTarget,
    whyRecommended: c.whyRecommended,
  }));

  return {
    primaryAction,
    dailyPriorities,
    weeklyPriorities,
    recoveryNeeded: missedTasks.length > 0,
    missedCount: missedTasks.length,
  };
}

export function recordReadinessSnapshot(userId: number) {
  const snapshot = getFullStudentSnapshot(userId);
  const readiness = computeReadinessScore(snapshot);
  const breakdown: Record<string, number> = {};
  for (const cat of readiness.categories) {
    breakdown[cat.key] = cat.score;
  }
  const today = new Date().toISOString().slice(0, 10);
  const existingToday = db
    .prepare("SELECT id FROM readiness_history WHERE user_id = ? AND recorded_at LIKE ?")
    .get(userId, `${today}%`) as { id: number } | undefined;

  if (existingToday) {
    db.prepare(
      'UPDATE readiness_history SET overall_score = ?, verified_score = ?, estimated_score = ?, breakdown = ? WHERE id = ?'
    ).run(readiness.overallScore, readiness.verifiedScore, readiness.estimatedScore, JSON.stringify(breakdown), existingToday.id);
  } else {
    db.prepare(
      'INSERT INTO readiness_history (user_id, overall_score, verified_score, estimated_score, breakdown, recorded_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(userId, readiness.overallScore, readiness.verifiedScore, readiness.estimatedScore, JSON.stringify(breakdown), today);
  }
  return readiness;
}
