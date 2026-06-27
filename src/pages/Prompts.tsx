import { useMemo, useState } from "react";
import { useStore } from "../store/useStore";
import { PROMPT_CATEGORIES } from "../store/prompts";
import { relativeTime } from "../lib/date";
import { Modal } from "../components/ui/Modal";
import { EmptyState } from "../components/ui/bits";
import type { PromptCategory } from "../types";

export function Prompts() {
  const data = useStore((s) => s.data);
  const practicePrompt = useStore((s) => s.practicePrompt);
  const addPrompt = useStore((s) => s.addPrompt);
  const deletePrompt = useStore((s) => s.deletePrompt);

  const [cat, setCat] = useState<PromptCategory | "all" | "practiced">("all");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [draftCat, setDraftCat] = useState<PromptCategory>("product-sense");
  const [copied, setCopied] = useState<string | null>(null);

  const catLabel = useMemo(() => Object.fromEntries(PROMPT_CATEGORIES.map((c) => [c.key, c.label])), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.prompts.filter((p) => {
      if (cat === "practiced" && p.practicedCount === 0) return false;
      if (cat !== "all" && cat !== "practiced" && p.category !== cat) return false;
      if (q && !p.text.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data.prompts, cat, query]);

  const practicedCount = data.prompts.filter((p) => p.practicedCount > 0).length;

  function copy(id: string, text: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    practicePrompt(id);
    setCopied(id);
    setTimeout(() => setCopied((c) => (c === id ? null : c)), 1400);
  }

  function saveDraft() {
    if (!draft.trim()) return;
    addPrompt(draftCat, draft.trim());
    setDraft("");
    setAdding(false);
  }

  return (
    <div className="page">
      <div className="toolbar">
        <button className="btn btn-primary" onClick={() => setAdding(true)}>+ Add prompt</button>
        <div className="search">
          <span className="search-icon">⌕</span>
          <input className="input" placeholder="Search prompts..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      <div className="chip-row" style={{ marginBottom: 20 }}>
        <button className={`tag selectable${cat === "all" ? " selected" : ""}`} onClick={() => setCat("all")}>
          All ({data.prompts.length})
        </button>
        <button className={`tag selectable${cat === "practiced" ? " selected" : ""}`} onClick={() => setCat("practiced")}>
          Practiced ({practicedCount})
        </button>
        {PROMPT_CATEGORIES.map((c) => (
          <button key={c.key} className={`tag selectable${cat === c.key ? " selected" : ""}`} onClick={() => setCat(c.key)}>
            {c.label}
          </button>
        ))}
      </div>

      {filtered.length ? (
        <div className="tile-grid">
          {filtered.map((p) => (
            <div key={p.id} className="prompt-card">
              <div className="row spread">
                <span className="badge">{catLabel[p.category] ?? p.category}</span>
                <div className="row" style={{ gap: 6 }}>
                  {p.practicedCount > 0 && (
                    <span className="badge confident" title={`Practiced ${p.practicedCount}×`}>
                      ✓ {p.practicedCount}
                    </span>
                  )}
                  {p.custom && (
                    <button className="btn btn-ghost btn-sm btn-danger" title="Delete" onClick={() => deletePrompt(p.id)}>✕</button>
                  )}
                </div>
              </div>
              <div className="prompt-text">{p.text}</div>
              <div className="tile-foot">
                <span className="small faint">
                  {p.lastPracticedAt ? `Practiced ${relativeTime(p.lastPracticedAt)}` : "Not practiced yet"}
                </span>
                <div className="row" style={{ gap: 6 }}>
                  <button className="btn btn-sm" onClick={() => copy(p.id, p.text)}>
                    {copied === p.id ? "Copied ✓" : "Copy"}
                  </button>
                  <button className="btn btn-sm btn-primary" onClick={() => practicePrompt(p.id)}>
                    Mark practiced
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="panel">
          <EmptyState glyph="✶" title="No prompts here" hint="Try another category or add your own." />
        </div>
      )}

      {adding && (
        <Modal
          title="Add a custom prompt"
          subtitle="Save a provocation you want to practice with repeatedly."
          onClose={() => setAdding(false)}
          footer={
            <>
              <button className="btn btn-ghost spacer" onClick={() => setAdding(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveDraft} disabled={!draft.trim()}>Save prompt</button>
            </>
          }
        >
          <div className="field">
            <label>Category</label>
            <select className="select" value={draftCat} onChange={(e) => setDraftCat(e.target.value as PromptCategory)}>
              {PROMPT_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Prompt</label>
            <span className="sub">Use [brackets] for things you'll swap in each time.</span>
            <textarea
              className="textarea"
              placeholder="e.g. What is [product]'s riskiest assumption, and how would you test it cheaply?"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoFocus
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
