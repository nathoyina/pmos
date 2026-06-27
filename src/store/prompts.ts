import type { Prompt, PromptCategory } from "../types";

export const PROMPT_CATEGORIES: { key: PromptCategory; label: string }[] = [
  { key: "product-sense", label: "Product Sense" },
  { key: "metrics", label: "Metrics" },
  { key: "strategy", label: "Strategy" },
  { key: "discovery", label: "Discovery" },
  { key: "prioritization", label: "Prioritization" },
  { key: "ai-tooling", label: "AI" },
  { key: "stakeholder-comms", label: "Communication" },
];

const seed: { category: PromptCategory; text: string }[] = [
  { category: "product-sense", text: "Pick a product you love. What is the single insight that makes it work, and what would break if that insight were wrong?" },
  { category: "product-sense", text: "If you had to remove one feature from [product] to make it better, which one and why?" },
  { category: "product-sense", text: "Describe the 'job' a user hires [product] to do, and the competing solution they'd use if it didn't exist." },
  { category: "product-sense", text: "What does [product] make easy that used to be hard, and who is hurt by that change?" },

  { category: "metrics", text: "What is the North Star metric for [product], and why is it better than the obvious alternatives?" },
  { category: "metrics", text: "Build a metric tree from a top-line number down to the levers a PM can actually move." },
  { category: "metrics", text: "Name a vanity metric for [product] and the honest metric it tries to hide behind." },
  { category: "metrics", text: "A metric jumped 30% overnight. List the 5 explanations you'd check before celebrating." },

  { category: "strategy", text: "What is [company]'s moat, and what would a smart competitor do to erode it?" },
  { category: "strategy", text: "Where should [company] NOT play, and why does saying no there strengthen the strategy?" },
  { category: "strategy", text: "Sequence the next three bets for [product]. Why this order and not another?" },
  { category: "strategy", text: "What has to be true for [company]'s strategy to work? Rank those assumptions by fragility." },

  { category: "discovery", text: "Write 5 discovery questions about [problem] that reveal behavior, not opinions." },
  { category: "discovery", text: "How would you find out if [problem] is actually painful enough that people pay to solve it?" },
  { category: "discovery", text: "Turn this complaint into a neutral problem statement: '[complaint]'." },
  { category: "discovery", text: "Who is the most extreme user of [product], and what would you learn by studying them?" },

  { category: "prioritization", text: "Given limited engineering time, defend why [feature A] beats [feature B] this quarter." },
  { category: "prioritization", text: "What is the cheapest thing you could ship to learn the most about [problem]?" },
  { category: "prioritization", text: "List 3 things [team] should stop doing to make room for what matters." },

  { category: "ai-tooling", text: "Where in [workflow] does AI genuinely add value, and where would it just add risk?" },
  { category: "ai-tooling", text: "Write an evaluation rubric for an AI feature in [product]. What counts as good vs harmful?" },
  { category: "ai-tooling", text: "Draft prompts that would let you produce a product teardown twice as fast without losing rigor." },

  { category: "stakeholder-comms", text: "Rewrite this update to lead with the 'so what': '[update]'." },
  { category: "stakeholder-comms", text: "Frame a hard decision for [stakeholder] as one recommendation with two alternatives and a tradeoff." },
  { category: "stakeholder-comms", text: "Turn this vague feedback into a specific, testable request: '[feedback]'." },
];

export function buildSeedPrompts(): Prompt[] {
  return seed.map((p, i) => ({
    id: `prompt-seed-${i}`,
    category: p.category,
    text: p.text,
    custom: false,
    practicedCount: 0,
    lastPracticedAt: undefined,
  }));
}
