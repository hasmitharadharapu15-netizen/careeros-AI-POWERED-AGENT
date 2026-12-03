import { GoogleGenAI, Type } from '@google/genai';
import { getFullStudentSnapshot, computeReadinessScore, computeSkillGaps, computeNextBestAction } from './scoring.ts';

function hasLiveGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.length > 12);
}

function getGeminiClient(): GoogleGenAI | null {
  if (!hasLiveGeminiKey()) return null;
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildStudentContextSummary(userId: number): string {
  const snap = getFullStudentSnapshot(userId);
  const gaps = computeSkillGaps(snap);
  const readiness = computeReadinessScore(snap);
  const nba = computeNextBestAction(snap, gaps);

  return JSON.stringify({
    name: snap.profile?.full_name || snap.user?.name,
    academicYear: snap.profile?.academic_year,
    degree: `${snap.profile?.degree} ${snap.profile?.branch}`.trim(),
    targetRole: snap.profile?.target_role,
    experienceLevel: snap.profile?.experience_level,
    dailyHours: snap.profile?.daily_hours,
    readinessScore: {
      overall: readiness.overallScore,
      verified: readiness.verifiedScore,
      estimated: readiness.estimatedScore,
      weakestCategories: readiness.weaknesses,
    },
    skillGaps: gaps.criticalGaps.map((g) => `${g.skill} (${g.currentLevel} -> ${g.targetLevel})`),
    completedLessons: snap.lessons.filter((l) => l.status === 'completed').map((l) => l.track_id),
    projects: snap.projects.map((p) => `${p.title} [${p.status}]`),
    recentMockTests: snap.mockTests.slice(0, 4).map((t) => `${t.category}: ${t.score_percent}%`),
    nextBestAction: nba.primaryAction.title,
  });
}

export async function generateCareerMentorReply(
  userId: number,
  userMessage: string,
  contextModule = 'general'
): Promise<{ reply: string; isDemoFallback: boolean; providerLabel: string }> {
  const contextJson = buildStudentContextSummary(userId);
  const ai = getGeminiClient();

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Student Digital Twin Profile:\n${contextJson}\n\nActive Module: ${contextModule}\nStudent Question: ${userMessage}`,
        config: {
          systemInstruction:
            'You are the CareerOS Personal AI Mentor. Always ground your advice in the student’s actual Digital Twin profile, target role, verified scores, skill gaps, projects, and mock test history provided in context. Never invent credentials, projects, or test scores they do not have. Explain WHAT to learn, WHY it matters, HOW to practice, and the concrete next step in structured, encouraging, practical language (under 260 words unless teaching code step-by-step).',
        },
      });
      const text = response.text?.trim();
      if (text) {
        return {
          reply: text,
          isDemoFallback: false,
          providerLabel: 'Live Gemini AI',
        };
      }
    } catch (err) {
      console.error('Gemini API mentor call failed, returning labeled demo fallback:', err);
    }
  }

  // Deterministic, profile-grounded Demo Mode response when live key is unavailable or fails
  const snap = getFullStudentSnapshot(userId);
  const gaps = computeSkillGaps(snap);
  const readiness = computeReadinessScore(snap);
  const nba = computeNextBestAction(snap, gaps);
  const lower = userMessage.toLowerCase();

  let tailoredBody = '';
  if (lower.includes('resume') || lower.includes('ats')) {
    const projectNames = snap.projects.map((p) => p.title).join(', ') || 'no recorded projects yet';
    tailoredBody = `Resume Review for ${snap.profile?.full_name || 'you'} (Target: ${snap.profile?.target_role}):\n- Current ATS/Profile score: ${readiness.categories.find((c) => c.key === 'resume')?.score || 0}/100.\n- Projects available to showcase: ${projectNames}.\n- Actionable improvement: Quantify outcomes in your project bullets (e.g., validation coverage or response time), ensure your GitHub URL is attached, and convert self-reported skills into verified Academy badges.`;
  } else if (lower.includes('skill') || lower.includes('gap') || lower.includes('learn')) {
    const gapList = gaps.criticalGaps.slice(0, 3).map((g, i) => `${i + 1}. ${g.skill} (${g.currentLevel} -> ${g.targetLevel}): Study ${g.recommendedTrackName} because ${g.whyItMatters}`).join('\n');
    tailoredBody = `Skill Gap Guidance for ${gaps.targetRole}:\n${gapList || 'All core target skills are currently on target! Focus on timed mock tests and advanced projects.'}\n\nRecommended Next Step: ${nba.primaryAction.title}.`;
  } else if (lower.includes('interview') || lower.includes('internship') || lower.includes('placement')) {
    const weakTest = snap.mockTests.find((t) => t.score_percent < 60);
    tailoredBody = `Internship & Interview Readiness Plan (${readiness.overallScore}/100):\n1. Focus on your ${snap.profile?.target_role} core stack and practice explaining your project architecture in 90 seconds.\n2. ${weakTest ? `Retake ${weakTest.category} after reviewing its weak concepts (${weakTest.weak_topics.join(', ')}).` : 'Take a timed Company-Style Placement mock test this week.'}\n3. Prepare 2 STAR behavioral stories covering a bug you resolved and a team collaboration win.`;
  } else if (lower.includes('project')) {
    tailoredBody = `Project Guidance for ${snap.profile?.experience_level} (${snap.profile?.target_role}):\n- Current projects: ${snap.projects.length}.\n- Next priority: Pick a problem-solving build from Build & Showcase, complete each milestone checkbox, write a clean README with architecture & setup steps, and link your GitHub repository to raise your Projects score (${readiness.categories.find((c) => c.key === 'projects')?.verified}/100 verified).`;
  } else {
    tailoredBody = `Guidance based on your Career Digital Twin (${snap.profile?.academic_year}, Target: ${snap.profile?.target_role}):\n- Career Readiness: ${readiness.overallScore}/100 (${readiness.verifiedScore} verified / ${readiness.estimatedScore} estimated).\n- Top Next Best Action: ${nba.primaryAction.title} — ${nba.primaryAction.whyRecommended}\n- Top Skill Gaps: ${gaps.criticalGaps.slice(0, 2).map((g) => g.skill).join(', ') || 'None critical right now'}.`;
  }

  return {
    reply: `[Demo Mode — Live Gemini API key unavailable] ${tailoredBody}`,
    isDemoFallback: true,
    providerLabel: 'Demo Mode (Profile-Grounded Fallback)',
  };
}

export async function generateResumeFeedback(userId: number): Promise<{
  atsScore: number;
  feedback: string[];
  improvedSummary: string;
  isDemoFallback: boolean;
}> {
  const snap = getFullStudentSnapshot(userId);
  const readiness = computeReadinessScore(snap);
  const gaps = computeSkillGaps(snap);
  const ai = getGeminiClient();

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Evaluate this student's real profile for an ATS-friendly resume targeting "${snap.profile?.target_role}":\n${buildStudentContextSummary(userId)}\nCurrent summary: "${snap.resume?.summary || ''}"\nReturn strict JSON with atsScore (integer 0-100), feedback (array of 3-4 specific factual improvements without inventing achievements), and improvedSummary (2-3 sentences strictly using their real recorded skills and projects).`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              atsScore: { type: Type.INTEGER },
              feedback: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvedSummary: { type: Type.STRING },
            },
          },
        },
      });
      const parsed = JSON.parse((response.text ?? '{}').trim());
      if (typeof parsed.atsScore === 'number' && Array.isArray(parsed.feedback)) {
        return {
          atsScore: Math.max(20, Math.min(98, parsed.atsScore)),
          feedback: parsed.feedback.slice(0, 5),
          improvedSummary: parsed.improvedSummary || snap.resume?.summary || '',
          isDemoFallback: false,
        };
      }
    } catch (err) {
      console.error('Gemini resume review error, using deterministic ATS rubric:', err);
    }
  }

  // Deterministic ATS rubric strictly from real profile data
  let score = 35;
  const feedback: string[] = [];
  if (snap.profile?.college && snap.profile?.degree) score += 10;
  else feedback.push('Add your college, degree, and branch in Student Profile.');
  if (snap.profile?.github_url) score += 10;
  else feedback.push('Add a valid GitHub profile link so recruiters can inspect your repositories.');
  if (snap.profile?.linkedin_url) score += 5;
  else feedback.push('Add your LinkedIn profile URL for recruiter verification.');
  if ((snap.profile?.technical_skills?.length || 0) >= 4) score += 12;
  else feedback.push('List at least 4 relevant technical skills and verify them in Learn & Upskill.');
  if (snap.projects.length >= 1) score += 15;
  else feedback.push('Add at least 1 documented project in Build & Showcase to prove hands-on skills.');
  if (snap.projects.some((p) => p.github_url)) score += 8;
  else feedback.push('Attach GitHub repository links to your completed projects.');
  if ((snap.resume?.summary?.length || 0) >= 60) score += 5;
  else feedback.push('Write a focused 2–3 sentence summary aligned to your target role.');
  if (gaps.criticalGaps.length > 0) {
    feedback.push(`Close missing ${gaps.criticalGaps[0].skill} keyword gap via the ${gaps.criticalGaps[0].recommendedTrackName} track.`);
  }
  if (feedback.length === 0) {
    feedback.push('Quantify measurable outcomes (e.g., latency, test coverage, dataset size) in each project bullet.');
  }

  const realSkills = (snap.profile?.technical_skills || []).map((s) => s.name).slice(0, 5).join(', ') || 'programming fundamentals';
  const realProject = snap.projects[0]?.title;
  const improvedSummary = `${snap.profile?.academic_year || 'Undergraduate'} ${snap.profile?.degree || ''} ${snap.profile?.branch || ''} student targeting ${snap.profile?.target_role || 'Software Engineering'} roles, with experience in ${realSkills}.${realProject ? ` Built ${realProject} with structured documentation.` : ''} Verified CareerOS Readiness: ${readiness.verifiedScore}/100.`;

  return {
    atsScore: Math.min(96, score),
    feedback,
    improvedSummary,
    isDemoFallback: true,
  };
}
