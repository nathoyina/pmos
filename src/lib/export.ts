import type { AppData, CaseStudy } from "../types";
import { SKILL_MAP } from "../store/skills";
import { TEMPLATE_LABEL } from "../store/useStore";

export function download(filename: string, content: string, type = "application/json") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportJSON(data: AppData) {
  download(`pm-learning-os-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2));
}

export function isAppData(value: unknown): value is AppData {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    Array.isArray(v.skills) &&
    Array.isArray(v.caseStudies) &&
    Array.isArray(v.prompts) &&
    Array.isArray(v.logs)
  );
}

function caseToMarkdown(c: CaseStudy): string {
  const skills = c.skills.map((s) => SKILL_MAP[s]?.name ?? s).join(", ");
  return [
    `## ${c.product || "Untitled"}`,
    ``,
    `*${TEMPLATE_LABEL[c.template]} · confidence: ${c.confidence}${skills ? ` · ${skills}` : ""}*`,
    ``,
    c.question ? `**Question**\n\n${c.question}\n` : "",
    c.observation ? `**Observation**\n\n${c.observation}\n` : "",
    c.insight ? `**Insight**\n\n${c.insight}\n` : "",
    c.recommendation ? `**Recommendation**\n\n${c.recommendation}\n` : "",
    c.learned ? `**What I learned**\n\n${c.learned}\n` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function portfolioToMarkdown(cases: CaseStudy[]): string {
  const header = [
    `# PM Portfolio`,
    ``,
    `_Selected product analysis and case studies. Exported ${new Date().toLocaleDateString()}._`,
    ``,
    `---`,
    ``,
  ].join("\n");
  return header + cases.map(caseToMarkdown).join("\n\n---\n\n");
}

export function exportPortfolioMarkdown(cases: CaseStudy[]) {
  download(`pm-portfolio-${new Date().toISOString().slice(0, 10)}.md`, portfolioToMarkdown(cases), "text/markdown");
}

export function exportPortfolioJSON(cases: CaseStudy[]) {
  download(`pm-portfolio-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(cases, null, 2));
}
