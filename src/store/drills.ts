import type { Drill } from "../types";

export const DRILLS: Drill[] = [
  {
    id: "drill-onboarding-critique",
    title: "Critique an app onboarding flow",
    skill: "ux-critique",
    format: "critique",
    minutes: 20,
    summary: "Walk through a real onboarding and judge clarity, friction, and first value.",
    steps: [
      "Pick an app you signed up for recently.",
      "List every step from open to first 'aha' moment.",
      "Mark each step as: necessary, friction, or delight.",
      "Name the single biggest drop-off risk.",
      "Propose one change and predict its effect.",
    ],
    prompt:
      "Critique [app]'s onboarding. Where does it create friction before delivering value? What is the fastest path to the first 'aha' moment, and what is one change you'd ship first?",
  },
  {
    id: "drill-product-teardown",
    title: "Write a product teardown",
    skill: "product-sense",
    format: "teardown",
    minutes: 35,
    summary: "Reverse-engineer a product's core insight, model, and key bets.",
    steps: [
      "State the core user and the job they hire it for.",
      "Identify the central product insight.",
      "Describe the business + growth model in 3 lines.",
      "Call out 2 sharp bets and 1 weakness.",
      "Write what you'd test next as the PM.",
    ],
    prompt:
      "Tear down [product]. What is the core insight that makes it work? What are its sharpest bets and biggest weakness? What would you investigate first if you joined the team?",
  },
  {
    id: "drill-success-metrics",
    title: "Define success metrics for a feature",
    skill: "metrics",
    format: "metrics",
    minutes: 20,
    summary: "Pick a primary metric, supporting metrics, and guardrails.",
    steps: [
      "Describe the feature and the behavior change you want.",
      "Choose one primary success metric.",
      "Add 2 supporting metrics that explain movement.",
      "Add 1-2 guardrail metrics to catch harm.",
      "Note how you'd know the metric is being gamed.",
    ],
    prompt:
      "Define success metrics for [feature]. What is the single primary metric, what supporting metrics explain it, and what guardrails prevent it from being gamed or causing harm?",
  },
  {
    id: "drill-complaints-to-problems",
    title: "Turn customer complaints into problem statements",
    skill: "customer-discovery",
    format: "discovery",
    minutes: 15,
    summary: "Convert raw complaints into neutral, solvable problem statements.",
    steps: [
      "Collect 5 real complaints (reviews, support, forums).",
      "For each, separate the emotion from the underlying need.",
      "Rewrite as: '[User] needs to [goal] but [obstacle].'",
      "Group the statements into themes.",
      "Pick the most valuable problem to pursue and say why.",
    ],
    prompt:
      "Here are 5 customer complaints about [product]. Rewrite each as a neutral problem statement using '[user] needs to [goal] but [obstacle]', then pick the highest-value problem and justify it.",
  },
  {
    id: "drill-rice-prioritization",
    title: "Prioritize ideas with RICE or impact/effort",
    skill: "prioritization",
    format: "prioritization",
    minutes: 25,
    summary: "Score competing ideas and defend the top of the list.",
    steps: [
      "List 5-7 candidate ideas for a product.",
      "Score each with RICE (reach, impact, confidence, effort).",
      "Sort and note where your gut disagrees with the score.",
      "Decide the top idea and the first to cut.",
      "Write a 3-line defense of your ordering.",
    ],
    prompt:
      "Score these ideas for [product] using RICE. Show the table, then defend the top-ranked item and explain why you'd cut the lowest, including where your judgment overrides the math.",
  },
  {
    id: "drill-ab-test",
    title: "Design an A/B test",
    skill: "experimentation",
    format: "experiment",
    minutes: 25,
    summary: "Form a hypothesis, define variants, metric, and decision rule.",
    steps: [
      "Write a hypothesis: 'We believe X will cause Y because Z.'",
      "Define control and variant precisely.",
      "Choose the primary metric and minimum effect worth shipping.",
      "Name guardrail metrics and a rough sample/duration.",
      "State the decision rule before seeing data.",
    ],
    prompt:
      "Design an A/B test for [change]. State the hypothesis, control vs variant, primary metric, guardrails, and the exact decision rule you'd commit to before launch.",
  },
  {
    id: "drill-prd-outline",
    title: "Write a PRD outline",
    skill: "product-writing",
    format: "writing",
    minutes: 30,
    summary: "Structure a tight one-page PRD that leads with the problem.",
    steps: [
      "Write the problem statement before any solution.",
      "State the target user and the success metric.",
      "Outline the solution in 3-5 bullets.",
      "List explicit non-goals and key risks.",
      "Add open questions you still need answered.",
    ],
    prompt:
      "Draft a one-page PRD outline for [feature]: problem, user, success metric, solution sketch, non-goals, risks, and open questions. Keep the problem section longer than the solution.",
  },
  {
    id: "drill-tradeoff",
    title: "Explain a product tradeoff",
    skill: "prioritization",
    format: "strategy",
    minutes: 15,
    summary: "Make a real tradeoff explicit and defend the call.",
    steps: [
      "Pick two things in tension (e.g. speed vs trust).",
      "State what each side optimizes for.",
      "Describe who wins and who loses with each choice.",
      "Make the call and name the cost you're accepting.",
      "Note what evidence would change your mind.",
    ],
    prompt:
      "Explain the tradeoff between [A] and [B] for [product]. What does each optimize for, who is affected, what call do you make, and what would change your mind?",
  },
  {
    id: "drill-interview-questions",
    title: "Create interview questions for a target customer",
    skill: "customer-discovery",
    format: "discovery",
    minutes: 15,
    summary: "Write non-leading questions that surface real behavior.",
    steps: [
      "Define the target customer and the assumption to test.",
      "Write 8 questions, past-tense and behavior-focused.",
      "Remove any question that hints at your solution.",
      "Add 2 follow-ups that dig into the last real story.",
      "Mark which question would most likely disprove you.",
    ],
    prompt:
      "Write 8 non-leading discovery questions for [target customer] about [problem]. Focus on past behavior, avoid pitching a solution, and flag the question most likely to disprove my assumption.",
  },
  {
    id: "drill-growth-loop",
    title: "Analyze a company's growth loop",
    skill: "strategy",
    format: "strategy",
    minutes: 30,
    summary: "Diagram how a product compounds usage into more usage.",
    steps: [
      "Pick a company with clear network or content effects.",
      "Draw the loop: input → action → output → reinvest.",
      "Identify the step with the most leverage.",
      "Note where the loop leaks or slows.",
      "Suggest one change to tighten the loop.",
    ],
    prompt:
      "Map [company]'s primary growth loop step by step. Where is the most leverage, where does it leak, and what one change would make the loop compound faster?",
  },
  {
    id: "drill-strategy-risks",
    title: "Identify risks in a product strategy",
    skill: "strategy",
    format: "strategy",
    minutes: 20,
    summary: "Stress-test a strategy by naming what could break it.",
    steps: [
      "Summarize the strategy in 2 sentences.",
      "List risks across market, execution, and timing.",
      "Rank the top 3 by likelihood × impact.",
      "For the top risk, write an early warning signal.",
      "Propose a cheap way to de-risk it now.",
    ],
    prompt:
      "Stress-test [company]'s strategy. What are the biggest market, execution, and timing risks? Rank the top three and suggest a cheap experiment to de-risk the most dangerous one.",
  },
  {
    id: "drill-vague-feedback",
    title: "Rewrite vague feedback into actionable insight",
    skill: "stakeholder-comms",
    format: "writing",
    minutes: 15,
    summary: "Turn fuzzy comments into clear, decision-ready guidance.",
    steps: [
      "Collect 3 pieces of vague feedback.",
      "For each, ask what decision it should inform.",
      "Rewrite as a specific, testable statement.",
      "Add the evidence or example that would confirm it.",
      "Note what you'd ask to clarify the rest.",
    ],
    prompt:
      "Rewrite this vague feedback into actionable insight: '[feedback]'. What decision should it inform, what is the specific testable version, and what clarifying question would you ask?",
  },
];

export const DRILL_MAP: Record<string, Drill> = Object.fromEntries(DRILLS.map((d) => [d.id, d]));
