import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AppData,
  CaseStudy,
  CaseTemplate,
  Drill,
  DrillAttempt,
  LogEntry,
  PromptCategory,
  Skill,
  SkillAreaKey,
  SkillStatus,
  Confidence,
  WeeklyReflection,
} from "../types";
import { buildSeedData } from "./seed";
import { isoWeekKey } from "../lib/date";

export const uid = (prefix = "id") =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const now = () => new Date().toISOString();

type Theme = "light" | "dark";

interface StoreState {
  data: AppData;
  theme: Theme;
  toggleTheme: () => void;

  // skills
  updateSkill: (key: SkillAreaKey, patch: Partial<Skill>) => void;

  // drills
  startAttempt: (drill: Drill) => string;
  saveAttempt: (id: string, patch: Partial<DrillAttempt>) => void;
  completeAttempt: (id: string) => void;
  deleteAttempt: (id: string) => void;
  addCustomDrill: (drill: Omit<Drill, "id">) => void;

  // case studies
  addCaseStudy: (c: Omit<CaseStudy, "id" | "createdAt" | "updatedAt">) => string;
  updateCaseStudy: (id: string, patch: Partial<CaseStudy>) => void;
  deleteCaseStudy: (id: string) => void;
  togglePortfolio: (id: string) => void;

  // prompts
  addPrompt: (category: PromptCategory, text: string) => void;
  practicePrompt: (id: string) => void;
  deletePrompt: (id: string) => void;

  // logs
  addLog: (l: Omit<LogEntry, "id" | "createdAt">) => void;
  updateLog: (id: string, patch: Partial<LogEntry>) => void;
  deleteLog: (id: string) => void;

  // weekly review
  saveReview: (r: Omit<WeeklyReflection, "updatedAt">) => void;

  // data management
  importData: (data: AppData) => void;
  resetData: () => void;
}

function emptyCase(): Omit<CaseStudy, "id" | "createdAt" | "updatedAt"> {
  return {
    template: "blank",
    product: "",
    question: "",
    observation: "",
    insight: "",
    recommendation: "",
    learned: "",
    skills: [],
    confidence: "medium",
    portfolio: false,
  };
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      data: buildSeedData(),
      theme: "light",
      toggleTheme: () => set((s) => ({ theme: s.theme === "light" ? "dark" : "light" })),

      updateSkill: (key, patch) =>
        set((s) => ({
          data: {
            ...s.data,
            skills: s.data.skills.map((sk) =>
              sk.key === key ? { ...sk, ...patch, updatedAt: now() } : sk,
            ),
          },
        })),

      startAttempt: (drill) => {
        const id = uid("att");
        const attempt: DrillAttempt = {
          id,
          drillId: drill.id,
          skill: drill.skill,
          startedAt: now(),
          response: "",
          reflection: "",
        };
        set((s) => ({ data: { ...s.data, attempts: [attempt, ...s.data.attempts] } }));
        return id;
      },
      saveAttempt: (id, patch) =>
        set((s) => ({
          data: {
            ...s.data,
            attempts: s.data.attempts.map((a) => (a.id === id ? { ...a, ...patch } : a)),
          },
        })),
      completeAttempt: (id) =>
        set((s) => ({
          data: {
            ...s.data,
            attempts: s.data.attempts.map((a) =>
              a.id === id ? { ...a, completedAt: a.completedAt ?? now() } : a,
            ),
          },
        })),
      deleteAttempt: (id) =>
        set((s) => ({
          data: { ...s.data, attempts: s.data.attempts.filter((a) => a.id !== id) },
        })),
      addCustomDrill: (drill) =>
        set((s) => ({
          data: { ...s.data, customDrills: [{ ...drill, id: uid("drill") }, ...s.data.customDrills] },
        })),

      addCaseStudy: (c) => {
        const id = uid("case");
        const ts = now();
        const full: CaseStudy = { ...emptyCase(), ...c, id, createdAt: ts, updatedAt: ts };
        set((s) => ({ data: { ...s.data, caseStudies: [full, ...s.data.caseStudies] } }));
        return id;
      },
      updateCaseStudy: (id, patch) =>
        set((s) => ({
          data: {
            ...s.data,
            caseStudies: s.data.caseStudies.map((c) =>
              c.id === id ? { ...c, ...patch, updatedAt: now() } : c,
            ),
          },
        })),
      deleteCaseStudy: (id) =>
        set((s) => ({
          data: { ...s.data, caseStudies: s.data.caseStudies.filter((c) => c.id !== id) },
        })),
      togglePortfolio: (id) =>
        set((s) => ({
          data: {
            ...s.data,
            caseStudies: s.data.caseStudies.map((c) =>
              c.id === id ? { ...c, portfolio: !c.portfolio, updatedAt: now() } : c,
            ),
          },
        })),

      addPrompt: (category, text) =>
        set((s) => ({
          data: {
            ...s.data,
            prompts: [
              { id: uid("prompt"), category, text, custom: true, practicedCount: 0 },
              ...s.data.prompts,
            ],
          },
        })),
      practicePrompt: (id) =>
        set((s) => ({
          data: {
            ...s.data,
            prompts: s.data.prompts.map((p) =>
              p.id === id
                ? { ...p, practicedCount: p.practicedCount + 1, lastPracticedAt: now() }
                : p,
            ),
          },
        })),
      deletePrompt: (id) =>
        set((s) => ({
          data: { ...s.data, prompts: s.data.prompts.filter((p) => p.id !== id) },
        })),

      addLog: (l) =>
        set((s) => ({
          data: {
            ...s.data,
            logs: [{ ...l, id: uid("log"), createdAt: now() }, ...s.data.logs],
          },
        })),
      updateLog: (id, patch) =>
        set((s) => ({
          data: {
            ...s.data,
            logs: s.data.logs.map((l) => (l.id === id ? { ...l, ...patch } : l)),
          },
        })),
      deleteLog: (id) =>
        set((s) => ({ data: { ...s.data, logs: s.data.logs.filter((l) => l.id !== id) } })),

      saveReview: (r) =>
        set((s) => {
          const existing = s.data.reviews.some((rv) => rv.weekKey === r.weekKey);
          const updated: WeeklyReflection = { ...r, updatedAt: now() };
          return {
            data: {
              ...s.data,
              reviews: existing
                ? s.data.reviews.map((rv) => (rv.weekKey === r.weekKey ? updated : rv))
                : [updated, ...s.data.reviews],
            },
          };
        }),

      importData: (data) => set(() => ({ data })),
      resetData: () => set(() => ({ data: buildSeedData() })),
    }),
    {
      name: "pm-learning-os",
      version: 1,
    },
  ),
);

export const currentWeekKey = () => isoWeekKey();

// Convenience selectors used across screens
export const confidenceLabel: Record<Confidence, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const statusFlow: Record<SkillStatus, SkillStatus> = {
  learning: "practicing",
  practicing: "confident",
  confident: "needs-review",
  "needs-review": "learning",
};

export const TEMPLATE_LABEL: Record<CaseTemplate, string> = {
  teardown: "Product teardown",
  "ux-critique": "UX critique",
  "metric-analysis": "Metric analysis",
  "strategy-memo": "Strategy memo",
  blank: "Blank",
};
