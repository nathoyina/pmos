import type { AppData, Skill } from "../types";
import { SKILL_AREAS } from "./skills";
import { buildSeedPrompts } from "./prompts";
import { dayKeyOffset } from "../lib/date";

function isoOffset(days: number, hour = 9): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

const skillSeed: Partial<Record<Skill["key"], Pick<Skill, "status" | "confidence" | "notes">>> = {
  "product-sense": {
    status: "practicing",
    confidence: "medium",
    notes: "Getting better at naming the core insight quickly. Still over-index on features I personally like.",
  },
  "customer-discovery": {
    status: "confident",
    confidence: "high",
    notes: "Strongest area. Watch for leading questions when I'm excited about a solution.",
  },
  metrics: {
    status: "needs-review",
    confidence: "low",
    notes: "Metric trees still feel mechanical. Want to practice spotting vanity metrics in the wild.",
  },
  strategy: {
    status: "learning",
    confidence: "low",
    notes: "Can describe moats but struggle to sequence bets. Read more on growth loops.",
  },
  prioritization: {
    status: "practicing",
    confidence: "medium",
    notes: "RICE is comfortable. Need to trust judgment over the spreadsheet more often.",
  },
  experimentation: {
    status: "learning",
    confidence: "low",
    notes: "Hypotheses are fine; reasoning about confounds and power is shaky.",
  },
  "ux-critique": {
    status: "confident",
    confidence: "high",
    notes: "Structured critique by heuristic is a habit now.",
  },
  "ai-tooling": {
    status: "practicing",
    confidence: "medium",
    notes: "Using prompts to speed up teardowns. Want a real eval rubric in my toolkit.",
  },
  "stakeholder-comms": {
    status: "needs-review",
    confidence: "medium",
    notes: "Lead with the 'so what' more. My updates bury the recommendation.",
  },
  "product-writing": {
    status: "practicing",
    confidence: "medium",
    notes: "PRDs are tighter. Problem sections still drift into solutions too early.",
  },
};

export function buildSeedData(): AppData {
  const skills: Skill[] = SKILL_AREAS.map((area) => {
    const s = skillSeed[area.key];
    return {
      key: area.key,
      status: s?.status ?? "learning",
      confidence: s?.confidence ?? "low",
      notes: s?.notes ?? "",
      updatedAt: isoOffset(-Math.floor(Math.random() * 6) - 1),
    };
  });

  return {
    createdAt: new Date().toISOString(),
    skills,
    prompts: buildSeedPrompts().map((p, i) =>
      i % 5 === 0
        ? { ...p, practicedCount: 1, lastPracticedAt: isoOffset(-(i % 7) - 1) }
        : p,
    ),
    attempts: [
      {
        id: "att-1",
        drillId: "drill-onboarding-critique",
        skill: "ux-critique",
        startedAt: isoOffset(-1, 8),
        completedAt: isoOffset(-1, 9),
        response:
          "Tore down Duolingo's onboarding. First value (a completed lesson) arrives before any signup wall, which is excellent. Friction: the goal-setting screen asks for commitment before showing competence. Biggest drop-off risk is the notification permission ask landing too early.",
        reflection: "Confirmed: deliver competence before asking for commitment. Reusable principle.",
      },
      {
        id: "att-2",
        drillId: "drill-success-metrics",
        skill: "metrics",
        startedAt: isoOffset(-2, 10),
        completedAt: isoOffset(-2, 10),
        response:
          "For a 'save for later' feature: primary = % of savers who return to a saved item within 7 days. Supporting = saves per active user, return visits. Guardrail = no drop in same-session conversion. Gaming risk: encouraging saves that never get revisited.",
        reflection: "Tying the metric to the *return* behavior, not the save action, made it much sharper.",
      },
      {
        id: "att-3",
        drillId: "drill-complaints-to-problems",
        skill: "customer-discovery",
        startedAt: isoOffset(-3, 14),
        completedAt: isoOffset(-3, 14),
        response:
          "Took 5 App Store reviews of a budgeting app. Rewrote each into '[user] needs to [goal] but [obstacle]'. The strongest theme: people need to trust the auto-categorization but can't correct it fast enough.",
        reflection: "Separating emotion from need is the whole game. The angriest review hid the clearest problem.",
      },
      {
        id: "att-4",
        drillId: "drill-rice-prioritization",
        skill: "prioritization",
        startedAt: isoOffset(-5, 11),
        completedAt: isoOffset(-5, 11),
        response:
          "Scored 6 ideas for a reading app. RICE put 'sync progress across devices' on top. My gut wanted 'social highlights' but confidence was low, so I held it for an experiment first.",
        reflection: "The score and my gut disagreeing was the useful signal, not the number itself.",
      },
    ],
    caseStudies: [
      {
        id: "case-1",
        template: "teardown",
        product: "Linear",
        question: "Why does Linear feel faster and calmer than other issue trackers?",
        observation:
          "Keyboard-first, opinionated defaults, and almost no configuration on first use. The app makes the common path effortless and hides the long tail behind a command menu.",
        insight:
          "Speed is a feature, and opinionated defaults are a form of taste that reduces decision fatigue for teams.",
        recommendation:
          "When I design tools, choose strong defaults over flexibility, and treat latency as a core part of the product, not an engineering detail.",
        learned:
          "Constraints can be a kindness. Removing options made the product feel more, not less, capable.",
        skills: ["product-sense", "ux-critique"],
        confidence: "high",
        portfolio: true,
        createdAt: isoOffset(-6),
        updatedAt: isoOffset(-1),
      },
      {
        id: "case-2",
        template: "metric-analysis",
        product: "A habit-tracking app (case practice)",
        question: "Is 'streak length' a healthy North Star or a vanity metric?",
        observation:
          "Long streaks correlate with retention, but the app nudges aggressively to protect streaks, which may inflate the metric without real value.",
        insight:
          "A metric that the product actively manipulates loses its power as an honest signal of value.",
        recommendation:
          "Pair streaks with a value metric like 'goals actually completed' and watch them together.",
        learned: "Ask 'can the product game this metric?' before trusting it.",
        skills: ["metrics", "strategy"],
        confidence: "medium",
        portfolio: false,
        createdAt: isoOffset(-4),
        updatedAt: isoOffset(-4),
      },
    ],
    logs: [
      {
        id: "log-1",
        date: dayKeyOffset(-1),
        practiced: "Onboarding critique of Duolingo and a quick teardown of Linear.",
        confused: "Still unsure how to size an experiment without real traffic numbers.",
        clicked: "Deliver competence before asking for commitment finally clicked.",
        revisit: "Statistical power for A/B tests.",
        skills: ["ux-critique", "product-sense"],
        drillIds: ["drill-onboarding-critique"],
        createdAt: isoOffset(-1, 18),
      },
      {
        id: "log-2",
        date: dayKeyOffset(-3),
        practiced: "Turned a batch of budgeting-app complaints into problem statements.",
        confused: "When two problems tie in value, how do I break the tie cleanly?",
        clicked: "The angriest feedback often hides the clearest, most valuable problem.",
        revisit: "A framework for tie-breaking between equally valuable problems.",
        skills: ["customer-discovery"],
        drillIds: ["drill-complaints-to-problems"],
        createdAt: isoOffset(-3, 19),
      },
    ],
    reviews: [],
    customDrills: [],
  };
}
