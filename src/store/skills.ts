import type { SkillArea, SkillAreaKey } from "../types";

export const SKILL_AREAS: SkillArea[] = [
  {
    key: "product-sense",
    name: "Product Sense",
    short: "Sense",
    description: "Reading users, judging product quality, and knowing what to build and why.",
    icon: "◎",
    accent: "256",
    suggestedExercises: [
      "Critique a recently used app's onboarding",
      "Pick a product and explain its core insight in 3 sentences",
      "Redesign one screen and justify every change",
    ],
  },
  {
    key: "customer-discovery",
    name: "Customer Discovery",
    short: "Discovery",
    description: "Talking to users, finding real problems, and avoiding leading questions.",
    icon: "✦",
    accent: "168",
    suggestedExercises: [
      "Write 8 non-leading interview questions for a target user",
      "Turn 5 complaints into crisp problem statements",
      "Draft a discovery plan for a fuzzy problem space",
    ],
  },
  {
    key: "metrics",
    name: "Metrics & Analytics",
    short: "Metrics",
    description: "Choosing the right measures, reading data honestly, and spotting vanity metrics.",
    icon: "▤",
    accent: "210",
    suggestedExercises: [
      "Define success + guardrail metrics for a feature",
      "Build a metric tree for a product's North Star",
      "Critique a dashboard for vanity metrics",
    ],
  },
  {
    key: "strategy",
    name: "Strategy",
    short: "Strategy",
    description: "Positioning, moats, sequencing, and connecting product to business.",
    icon: "♟",
    accent: "20",
    suggestedExercises: [
      "Map a company's growth loop end to end",
      "Identify the 3 biggest risks in a strategy",
      "Write a one-page strategy memo for a product bet",
    ],
  },
  {
    key: "prioritization",
    name: "Prioritization",
    short: "Priority",
    description: "Making tradeoffs explicit and defending what to do now vs later.",
    icon: "≣",
    accent: "300",
    suggestedExercises: [
      "Score 6 ideas with RICE and defend the top one",
      "Run an impact/effort sort and cut the bottom half",
      "Explain a real product tradeoff you'd make",
    ],
  },
  {
    key: "experimentation",
    name: "Experimentation",
    short: "Experiments",
    description: "Designing tests, forming hypotheses, and reasoning about causality.",
    icon: "⚗",
    accent: "140",
    suggestedExercises: [
      "Design an A/B test with a clear hypothesis",
      "Identify confounds in an experiment result",
      "Write a hypothesis using the 'we believe' format",
    ],
  },
  {
    key: "ux-critique",
    name: "UX Critique",
    short: "UX",
    description: "Evaluating flows, friction, and clarity with a structured eye.",
    icon: "◳",
    accent: "44",
    suggestedExercises: [
      "Critique an onboarding flow heuristic by heuristic",
      "Find 3 moments of friction in a checkout",
      "Rewrite confusing microcopy on one screen",
    ],
  },
  {
    key: "ai-tooling",
    name: "AI / Product Tooling",
    short: "AI",
    description: "Using AI well in product work and judging AI-shaped product bets.",
    icon: "✶",
    accent: "276",
    suggestedExercises: [
      "Draft prompts to speed up a teardown",
      "Spot where AI adds vs subtracts value in a flow",
      "Write an eval rubric for an AI feature",
    ],
  },
  {
    key: "stakeholder-comms",
    name: "Stakeholder Communication",
    short: "Comms",
    description: "Aligning people, framing decisions, and writing for clarity under pressure.",
    icon: "❖",
    accent: "350",
    suggestedExercises: [
      "Rewrite a decision as a crisp recommendation",
      "Draft an update that leads with the 'so what'",
      "Turn vague feedback into actionable insight",
    ],
  },
  {
    key: "product-writing",
    name: "Product Writing",
    short: "Writing",
    description: "PRDs, narratives, and arguments that are clear, tight, and persuasive.",
    icon: "✎",
    accent: "190",
    suggestedExercises: [
      "Write a one-page PRD outline for a feature",
      "Compress a messy idea into a 6-line narrative",
      "Write the problem statement before any solution",
    ],
  },
];

export const SKILL_MAP: Record<SkillAreaKey, SkillArea> = Object.fromEntries(
  SKILL_AREAS.map((s) => [s.key, s]),
) as Record<SkillAreaKey, SkillArea>;
