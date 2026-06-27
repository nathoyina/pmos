// Core data model for PM Learning OS

export type SkillAreaKey =
  | "product-sense"
  | "customer-discovery"
  | "metrics"
  | "strategy"
  | "prioritization"
  | "experimentation"
  | "ux-critique"
  | "ai-tooling"
  | "stakeholder-comms"
  | "product-writing";

export type SkillStatus = "learning" | "practicing" | "confident" | "needs-review";

export type Confidence = "low" | "medium" | "high";

export interface SkillArea {
  key: SkillAreaKey;
  name: string;
  short: string;
  description: string;
  icon: string; // emoji glyph used as a calm visual marker
  accent: string; // hsl hue base for subtle per-skill color
  suggestedExercises: string[];
}

export interface Skill {
  key: SkillAreaKey;
  status: SkillStatus;
  confidence: Confidence;
  notes: string;
  updatedAt: string;
}

export type DrillFormat =
  | "critique"
  | "teardown"
  | "metrics"
  | "discovery"
  | "prioritization"
  | "experiment"
  | "writing"
  | "strategy";

export interface Drill {
  id: string;
  title: string;
  skill: SkillAreaKey;
  format: DrillFormat;
  minutes: number;
  summary: string;
  steps: string[];
  prompt: string;
}

export interface DrillAttempt {
  id: string;
  drillId: string;
  skill: SkillAreaKey;
  startedAt: string;
  completedAt?: string;
  response: string;
  reflection: string;
}

export type CaseTemplate = "teardown" | "ux-critique" | "metric-analysis" | "strategy-memo" | "blank";

export interface CaseStudy {
  id: string;
  template: CaseTemplate;
  product: string;
  question: string;
  observation: string;
  insight: string;
  recommendation: string;
  learned: string;
  skills: SkillAreaKey[];
  confidence: Confidence;
  portfolio: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PromptCategory =
  | "product-sense"
  | "metrics"
  | "strategy"
  | "discovery"
  | "prioritization"
  | "ai-tooling"
  | "stakeholder-comms";

export interface Prompt {
  id: string;
  category: PromptCategory;
  text: string;
  custom: boolean;
  practicedCount: number;
  lastPracticedAt?: string;
}

export interface LogEntry {
  id: string;
  date: string; // yyyy-mm-dd
  practiced: string;
  confused: string;
  clicked: string;
  revisit: string;
  skills: SkillAreaKey[];
  drillIds: string[];
  createdAt: string;
}

export interface WeeklyReflection {
  weekKey: string; // ISO week id, e.g. 2026-W26
  improved: string;
  fuzzy: string;
  explainBetter: string;
  practiceNext: string;
  updatedAt: string;
}

export interface AppData {
  skills: Skill[];
  attempts: DrillAttempt[];
  caseStudies: CaseStudy[];
  prompts: Prompt[];
  logs: LogEntry[];
  reviews: WeeklyReflection[];
  customDrills: Drill[];
  createdAt: string;
}
