import type { AppData, SkillAreaKey, SkillStatus } from "../types";
import { todayKey, dayKeyOffset, isThisWeek } from "./date";

export interface SkillActivity {
  attempts: number; // completed drill attempts
  cases: number; // case studies tagged with skill
  reflections: number; // log entries linked to skill
  total: number;
  progress: number; // 0-100, derived from real activity
  lastActiveAt?: string;
}

// Progress is earned through deliberate practice + reflection, never from
// arbitrary points. Each kind of activity contributes with diminishing returns
// so that breadth and repetition both matter but neither is gameable.
export function skillActivity(skill: SkillAreaKey, data: AppData): SkillActivity {
  const attempts = data.attempts.filter((a) => a.skill === skill && a.completedAt);
  const cases = data.caseStudies.filter((c) => c.skills.includes(skill));
  const reflections = data.logs.filter((l) => l.skills.includes(skill));

  const dates = [
    ...attempts.map((a) => a.completedAt!),
    ...cases.map((c) => c.updatedAt),
    ...reflections.map((l) => l.createdAt),
  ].sort();
  const lastActiveAt = dates[dates.length - 1];

  // weighted, with a soft cap via sqrt-style diminishing returns
  const raw =
    attempts.length * 14 + cases.length * 18 + reflections.length * 8;
  const progress = Math.min(100, Math.round(100 * (1 - Math.exp(-raw / 60))));

  return {
    attempts: attempts.length,
    cases: cases.length,
    reflections: reflections.length,
    total: attempts.length + cases.length + reflections.length,
    progress,
    lastActiveAt,
  };
}

export const STATUS_LABEL: Record<SkillStatus, string> = {
  learning: "Learning",
  practicing: "Practicing",
  confident: "Confident",
  "needs-review": "Needs review",
};

export const STATUS_ORDER: SkillStatus[] = ["learning", "practicing", "confident", "needs-review"];

// Days in a row with at least one practice activity (drill, case, or log).
export function practiceStreak(data: AppData): number {
  const activeDays = new Set<string>();
  data.attempts.forEach((a) => a.completedAt && activeDays.add(a.completedAt.slice(0, 10)));
  data.caseStudies.forEach((c) => activeDays.add(c.updatedAt.slice(0, 10)));
  data.logs.forEach((l) => activeDays.add(l.date));

  let streak = 0;
  // Allow today to be empty without breaking the streak (count from yesterday).
  let offset = activeDays.has(todayKey()) ? 0 : -1;
  // If neither today nor yesterday active, streak is 0.
  if (offset === -1 && !activeDays.has(dayKeyOffset(-1))) return 0;
  while (activeDays.has(dayKeyOffset(offset))) {
    streak += 1;
    offset -= 1;
  }
  return streak;
}

export function activeThisWeek(data: AppData) {
  return {
    attempts: data.attempts.filter((a) => a.completedAt && isThisWeek(a.completedAt)).length,
    cases: data.caseStudies.filter((c) => isThisWeek(c.updatedAt)).length,
    logs: data.logs.filter((l) => isThisWeek(l.createdAt)).length,
    prompts: data.prompts.filter((p) => p.lastPracticedAt && isThisWeek(p.lastPracticedAt)).length,
  };
}

export interface SkillStanding {
  skill: SkillAreaKey;
  activity: SkillActivity;
  status: SkillStatus;
}

export function rankedSkills(data: AppData): SkillStanding[] {
  return data.skills
    .map((s) => ({ skill: s.key, activity: skillActivity(s.key, data), status: s.status }))
    .sort((a, b) => a.activity.progress - b.activity.progress);
}

// What should I practice next? Prefer skills marked needs-review, then lowest
// progress, then least recently touched.
export function suggestNextSkill(data: AppData): SkillStanding | undefined {
  const ranked = rankedSkills(data);
  const review = ranked.find((s) => s.status === "needs-review");
  return review ?? ranked[0];
}
