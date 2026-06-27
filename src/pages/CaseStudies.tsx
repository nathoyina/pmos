import { useMemo, useState } from "react";
import { useStore, TEMPLATE_LABEL } from "../store/useStore";
import { SKILL_AREAS } from "../store/skills";
import { relativeTime } from "../lib/date";
import { Modal } from "../components/ui/Modal";
import {
  ConfidenceDots,
  ConfidencePicker,
  EmptyState,
  SkillTagPicker,
  SkillTags,
} from "../components/ui/bits";
import type { CaseStudy, CaseTemplate, Confidence, SkillAreaKey } from "../types";

const TEMPLATES: {
  key: CaseTemplate;
  label: string;
  glyph: string;
  desc: string;
  skills: SkillAreaKey[];
  question: string;
}[] = [
  { key: "teardown", label: "Product teardown", glyph: "◎", desc: "Reverse-engineer a product's insight and bets.", skills: ["product-sense"], question: "What core insight makes this product work, and what are its sharpest bets?" },
  { key: "ux-critique", label: "UX critique", glyph: "◳", desc: "Evaluate a flow for friction and clarity.", skills: ["ux-critique"], question: "Where does this flow create friction, and what is the fastest path to value?" },
  { key: "metric-analysis", label: "Metric analysis", glyph: "▤", desc: "Interrogate a product's metrics honestly.", skills: ["metrics"], question: "Is this the right metric, and how could it be gamed?" },
  { key: "strategy-memo", label: "Strategy memo", glyph: "♟", desc: "Argue a product bet on one page.", skills: ["strategy"], question: "What should this company do next, and what has to be true for it to work?" },
  { key: "blank", label: "Blank note", glyph: "✎", desc: "Start from a clean page.", skills: [], question: "" },
];

const FIELDS: { key: keyof CaseStudy; label: string; sub: string; placeholder: string; big?: boolean }[] = [
  { key: "question", label: "Question", sub: "What are you trying to figure out?", placeholder: "The question driving this analysis..." },
  { key: "observation", label: "Observation", sub: "What did you actually see?", placeholder: "What you noticed, with specifics...", big: true },
  { key: "insight", label: "Insight", sub: "What does it mean?", placeholder: "The underlying principle or 'so what'...", big: true },
  { key: "recommendation", label: "Recommendation", sub: "What would you do?", placeholder: "The call you'd make as the PM..." },
  { key: "learned", label: "What I learned", sub: "What will you carry forward?", placeholder: "A reusable lesson for your own practice..." },
];

export function CaseStudies() {
  const data = useStore((s) => s.data);
  const addCaseStudy = useStore((s) => s.addCaseStudy);
  const updateCaseStudy = useStore((s) => s.updateCaseStudy);
  const deleteCaseStudy = useStore((s) => s.deleteCaseStudy);
  const togglePortfolio = useStore((s) => s.togglePortfolio);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [query, setQuery] = useState("");
  const [skill, setSkill] = useState<SkillAreaKey | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.caseStudies.filter((c) => {
      if (skill !== "all" && !c.skills.includes(skill)) return false;
      if (q && !`${c.product} ${c.question} ${c.insight} ${c.observation}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data.caseStudies, query, skill]);

  const editing = editingId ? data.caseStudies.find((c) => c.id === editingId) : undefined;

  function createFrom(t: (typeof TEMPLATES)[number]) {
    const id = addCaseStudy({
      template: t.key,
      product: "",
      question: t.question,
      observation: "",
      insight: "",
      recommendation: "",
      learned: "",
      skills: t.skills,
      confidence: "medium",
      portfolio: false,
    });
    setPicking(false);
    setEditingId(id);
  }

  function toggleSkill(key: SkillAreaKey) {
    if (!editing) return;
    const next = editing.skills.includes(key)
      ? editing.skills.filter((s) => s !== key)
      : [...editing.skills, key];
    updateCaseStudy(editing.id, { skills: next });
  }

  return (
    <div className="page">
      <div className="toolbar">
        <button className="btn btn-primary" onClick={() => setPicking(true)}>
          + New case study
        </button>
        <div className="search">
          <span className="search-icon">⌕</span>
          <input className="input" placeholder="Search cases..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select className="select" style={{ width: "auto" }} value={skill} onChange={(e) => setSkill(e.target.value as SkillAreaKey | "all")}>
          <option value="all">All skills</option>
          {SKILL_AREAS.map((a) => (
            <option key={a.key} value={a.key}>{a.name}</option>
          ))}
        </select>
      </div>

      {filtered.length ? (
        <div className="tile-grid">
          {filtered.map((c) => (
            <div key={c.id} className="tile" style={{ cursor: "pointer" }} onClick={() => setEditingId(c.id)}>
              <div className="tile-head">
                <span className="badge">{TEMPLATE_LABEL[c.template]}</span>
                <button
                  className="btn btn-ghost btn-sm"
                  title={c.portfolio ? "In portfolio" : "Add to portfolio"}
                  onClick={(e) => { e.stopPropagation(); togglePortfolio(c.id); }}
                  style={{ color: c.portfolio ? "var(--warn)" : "var(--faint)" }}
                >
                  {c.portfolio ? "★" : "☆"}
                </button>
              </div>
              <div className="tile-title serif" style={{ fontSize: 17 }}>{c.product || "Untitled case"}</div>
              <div className="tile-summary">{c.insight || c.observation || c.question || "No notes yet."}</div>
              <SkillTags skills={c.skills} />
              <div className="tile-foot">
                <ConfidenceDots value={c.confidence} />
                <span className="small faint">{relativeTime(c.updatedAt)}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="panel">
          <EmptyState
            glyph="❡"
            title={data.caseStudies.length ? "No matching cases" : "Your journal is empty"}
            hint="Capture a teardown, UX critique, or strategy note to start building judgment."
          />
        </div>
      )}

      {/* Template picker */}
      {picking && (
        <Modal
          title="Start a case study"
          subtitle="Pick a template to capture your thinking quickly."
          onClose={() => setPicking(false)}
        >
          <div className="grid grid-2" style={{ gap: 12 }}>
            {TEMPLATES.map((t) => (
              <button key={t.key} className="tile" style={{ textAlign: "left", cursor: "pointer" }} onClick={() => createFrom(t)}>
                <div className="row" style={{ gap: 10 }}>
                  <span className="skill-icon">{t.glyph}</span>
                  <div className="tile-title" style={{ fontSize: 14 }}>{t.label}</div>
                </div>
                <div className="tile-summary" style={{ fontSize: 12.5 }}>{t.desc}</div>
              </button>
            ))}
          </div>
        </Modal>
      )}

      {/* Editor */}
      {editing && (
        <Modal
          title={editing.product || "New case study"}
          subtitle={`${TEMPLATE_LABEL[editing.template]} · saved automatically`}
          onClose={() => setEditingId(null)}
          wide
          footer={
            <>
              <button
                className="btn btn-ghost btn-danger spacer"
                onClick={() => { deleteCaseStudy(editing.id); setEditingId(null); }}
              >
                Delete
              </button>
              <button
                className="btn"
                onClick={() => togglePortfolio(editing.id)}
                style={{ color: editing.portfolio ? "var(--warn)" : undefined }}
              >
                {editing.portfolio ? "★ In portfolio" : "☆ Add to portfolio"}
              </button>
              <button className="btn btn-primary" onClick={() => setEditingId(null)}>Done</button>
            </>
          }
        >
          <div className="field">
            <label>Product / company</label>
            <input
              className="input"
              placeholder="e.g. Notion, Spotify, your own product idea..."
              value={editing.product}
              onChange={(e) => updateCaseStudy(editing.id, { product: e.target.value })}
              autoFocus
            />
          </div>

          {FIELDS.map((f) => (
            <div className="field" key={f.key as string}>
              <label>{f.label} <span className="sub">· {f.sub}</span></label>
              <textarea
                className={`textarea${f.big ? " writing" : ""}`}
                placeholder={f.placeholder}
                value={(editing[f.key] as string) || ""}
                onChange={(e) => updateCaseStudy(editing.id, { [f.key]: e.target.value } as Partial<CaseStudy>)}
              />
            </div>
          ))}

          <div className="grid grid-2" style={{ alignItems: "start", marginTop: 4 }}>
            <div className="field" style={{ margin: 0 }}>
              <label>Skill areas</label>
              <SkillTagPicker selected={editing.skills} onToggle={toggleSkill} />
            </div>
            <div className="field" style={{ margin: 0 }}>
              <label>Confidence in this analysis</label>
              <ConfidencePicker
                value={editing.confidence}
                onChange={(c: Confidence) => updateCaseStudy(editing.id, { confidence: c })}
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
