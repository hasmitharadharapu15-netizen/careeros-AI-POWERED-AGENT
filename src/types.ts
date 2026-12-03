export type ModuleId =
  | 'dashboard'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'build'
  | 'opportunities'
  | 'identity'
  | 'placements'
  | 'mentor'
  | 'profile';

export interface SkillEntry {
  name: string;
  level: 'Missing' | 'Beginner' | 'Intermediate' | 'Advanced';
  verified?: boolean;
  source?: string;
}

export interface CertificationEntry {
  title: string;
  issuer: string;
  year: string;
  credentialUrl?: string;
}

export interface StudentProfile {
  user_id: number;
  full_name: string;
  avatar_url: string;
  college: string;
  degree: string;
  branch: string;
  academic_year: string;
  target_role: string;
  experience_level: 'Beginner' | 'Intermediate' | 'Advanced';
  daily_hours: number;
  interests: string[];
  technical_skills: SkillEntry[];
  baseline_skills: SkillEntry[];
  soft_skills: string[];
  certifications: CertificationEntry[];
  achievements: string[];
  linkedin_url: string;
  github_url: string;
  portfolio_bio: string;
  career_goal_clarity: string;
  learning_streak: number;
  onboarding_completed: number;
}

export interface RoadmapItem {
  id: number;
  phase: 'Daily' | 'Weekly' | 'Monthly' | 'Long-Term';
  title: string;
  description: string;
  action_steps: string[];
  skill_dependency: string;
  due_date: string;
  estimated_hours: number;
  status: 'pending' | 'in_progress' | 'completed' | 'missed' | 'recovered';
  milestone_type: string;
  completed_at: string | null;
}

export interface ProjectEntry {
  id: number;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  domain: string;
  problem_statement: string;
  objectives: string[];
  tech_stack: string[];
  prerequisites: string[];
  milestones: Array<{ title: string; done: boolean }>;
  github_url: string;
  documentation_notes: string;
  evaluation_feedback: string;
  status: 'planned' | 'in_progress' | 'completed';
  updated_at: string;
}

export interface MockTestAttempt {
  id: number;
  category: string;
  difficulty: string;
  total_questions: number;
  correct_count: number;
  score_percent: number;
  time_taken_sec: number;
  weak_topics: string[];
  created_at: string;
}

export interface TwinPayload {
  snapshot: {
    user: { id: number; email: string; name: string; created_at: string };
    profile: StudentProfile;
    latestAssessment: {
      aptitude_score: number;
      tech_baseline_score: number;
      strengths: string[];
      weaknesses: string[];
      recommended_paths: Array<{ id?: string; role: string; match: number; difficulty?: string; reason: string }>;
      selected_goal: string;
    } | null;
    roadmap: RoadmapItem[];
    lessons: Array<{
      track_id: string;
      topic_id: string;
      status: 'not_started' | 'in_progress' | 'completed';
      exercise_completed: number;
      assignment_submitted: number;
      assignment_notes: string;
      quiz_score: number;
      attempts: number;
    }>;
    projects: ProjectEntry[];
    applications: Array<{
      id: number;
      opportunity_id: string;
      title: string;
      company: string;
      type: string;
      status: string;
      deadline: string;
      notes: string;
      applied_at: string | null;
    }>;
    mockTests: MockTestAttempt[];
    resume: {
      template_style: 'modern' | 'academic' | 'minimal';
      summary: string;
      target_role: string;
      ats_score: number;
      ats_feedback: string[];
      cover_letter: string;
    } | null;
    history: Array<{
      overall_score: number;
      verified_score: number;
      estimated_score: number;
      recorded_at: string;
    }>;
    notifications: Array<{
      id: number;
      title: string;
      message: string;
      category: string;
      is_read: number;
      created_at: string;
    }>;
  };
  readiness: {
    overallScore: number;
    verifiedScore: number;
    estimatedScore: number;
    categories: Array<{
      key: string;
      label: string;
      score: number;
      verified: number;
      estimated: number;
      weight: number;
    }>;
    strengths: string[];
    weaknesses: string[];
    improvementSuggestions: string[];
  };
  skillGaps: {
    targetRole: string;
    readinessMatchPercent: number;
    gaps: Array<{
      skill: string;
      baselineLevel: string;
      baselineRank: number;
      currentLevel: string;
      currentRank: number;
      targetLevel: string;
      targetRank: number;
      verified: boolean;
      gapSize: number;
      status: string;
      whyItMatters: string;
      recommendedTrackId: string;
      recommendedTrackName: string;
    }>;
    criticalGaps: Array<{
      skill: string;
      currentLevel: string;
      targetLevel: string;
      whyItMatters: string;
      recommendedTrackId: string;
      recommendedTrackName: string;
    }>;
  };
  nextBestAction: {
    primaryAction: {
      id: string;
      title: string;
      moduleTarget: ModuleId;
      actionLabel: string;
      whyRecommended: string;
      urgency: 'High' | 'Medium' | 'Normal';
    };
    dailyPriorities: Array<{ id: number; title: string; phase: string; dueDate: string; status: string }>;
    weeklyPriorities: Array<{ id: string; title: string; moduleTarget: ModuleId; whyRecommended: string }>;
    recoveryNeeded: boolean;
    missedCount: number;
  };
  aiConfigured: boolean;
}
