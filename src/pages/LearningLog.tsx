import { useMemo, useState } from "react";
import { useStore } from "../store/useStore";
import { DRILLS, DRILL_MAP } from "../store/drills";
import { formatDate, relativeTime, todayKey } from "../lib/date";
import { Modal } from "../components/ui/Modal";
import { EmptyState, SkillTagPicker, SkillTags } from "../components/ui/bits";
import type { LogEntry, SkillAreaKey } from "../types";

type TextField = "practiced" | "clicked" | "confused" | "revisit";

const PROMPTS: { key: TextField; label: string; placeholder: string }[] = [
  { key: "practiced", label: "What I practiced", placeholder: "Drills, reading, teardowns, conversations..." },
  { key: "clicked", label: "What clicked", placeholder: "An idea that finally made sense..." },
  { key: "confused", label: "What confused me", placeholder: "Something still murky..." },
  { key: "revisit", label: "What I want to revisit", placeholder: "A concept to come back to..." },
];

type Draft = Pick<LogEntry, "date" | "practiced" | "clicked" | "confused" | "revisit" | "skills" | "drillIds">;

function emptyDraft(): Draft {
  return { date: todayKey(), practiced: "", clicked: "", confused: "", revisit: "", skills: [], drillIds: [] };
}

export function LearningLog() {
  const data = useStore((s) => s.data);
  const addLog = useStore((s) => s.addLog);
  const updateLog = useStore((s) => s.updateLog);
  const deleteLog = useStore((s) => s.deleteLog);

  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [editId, setEditId] = useState<string | null>(null);

  const sorted = useMemo(
    () => [...data.logs].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
    [data.logs],
  );

  const editing = editId ? data.logs.find((l) => l.id === editId) : undefined;

  function toggleSkill(key: SkillAreaKey, set: (fn: (d: Draft) => Draft) => void) {
    set((d) => ({
      ...d,
      skills: d.skills.includes(key) ? d.skills.filter((s) => s !== key) : [...d.skills, key],
    }));
  }

  function toggleDrill(id: string, set: (fn: (d: Draft) => Draft) => void) {
    set((d) => ({
      ...d,
      drillIds: d.drillIds.includes(id) ? d.drillIds.filter((x) => x !== id) : [...d.drillIds, id],
    }));
  }

  function save() {
    const hasContent = draft.practiced || draft.clicked || draft.confused || draft.revisit;
    if (!hasContent) return;
    addLog(draft);
    setDraft(emptyDraft());
    setComposing(false);
  }

  return (
    <div className="page page-narrow">
      {!composing ? (
        <button className="btn btn-primary" style={{ marginBottom: 20 }} onClick={() => setComposing(true)}>
          + New log entry
        </button>
      ) : (
        <div className="panel" style={{ marginBottom: 24 }}>
          <div className="panel-head">
            <h2>New entry</h2>
            <input
              className="input"
              type="date"
              style={{ width: "auto" }}
              value={draft.date}
              onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
            />
          </div>
          {PROMPTS.map((p) => (
            <div className="field" key={p.key as string}>
              <label>{p.label}</label>
              <textarea
                className="textarea"
                style={{ minHeight: 70 }}
                placeholder={p.placeholder}
                value={draft[p.key] as string}
                onChange={(e) => setDraft((d) => ({ ...d, [p.key]: e.target.value }))}
              />
            </div>
          ))}
          <div className="field">
            <label>Link skills</label>
            <SkillTagPicker selected={draft.skills} onToggle={(k) => toggleSkill(k, setDraft)} />
          </div>
          <div className="field">
            <label>Link drills practiced</label>
            <div className="chip-row">
              {DRILLS.map((dr) => (
                <button
                  key={dr.id}
                  type="button"
                  className={`tag selectable${draft.drillIds.includes(dr.id) ? " selected" : ""}`}
                  onClick={() => toggleDrill(dr.id, setDraft)}
                >
                  {dr.title}
                </button>
              ))}
            </div>
          </div>
          <div className="row" style={{ justifyContent: "flex-end", gap: 10 }}>
            <button className="btn btn-ghost" onClick={() => { setComposing(false); setDraft(emptyDraft()); }}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>Save entry</button>
          </div>
        </div>
      )}

      {sorted.length ? (
        <div className="stack">
          {sorted.map((l) => (
            <div key={l.id} className="panel">
              <div className="row spread" style={{ marginBottom: 10 }}>
                <h3 className="serif" style={{ fontSize: 16 }}>{formatDate(l.date)}</h3>
                <div className="row" style={{ gap: 8 }}>
                  <span className="small faint">{relativeTime(l.createdAt)}</span>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditId(l.id)}>Edit</button>
                  <button className="btn btn-ghost btn-sm btn-danger" onClick={() => deleteLog(l.id)}>✕</button>
                </div>
              </div>
              <div className="stack" style={{ gap: 10 }}>
                {PROMPTS.filter((p) => (l[p.key] as string)?.trim()).map((p) => (
                  <div key={p.key as string}>
                    <div className="small" style={{ fontWeight: 600, color: "var(--muted)" }}>{p.label}</div>
                    <div style={{ whiteSpace: "pre-wrap" }}>{l[p.key] as string}</div>
                  </div>
                ))}
              </div>
              {(l.skills.length > 0 || l.drillIds.length > 0) && (
                <div className="row row-wrap" style={{ gap: 8, marginTop: 12 }}>
                  <SkillTags skills={l.skills} />
                  {l.drillIds.map((id) => (
                    <span key={id} className="tag">⚑ {DRILL_MAP[id]?.title ?? "Drill"}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        !composing && (
          <div className="panel">
            <EmptyState glyph="✎" title="No log entries yet" hint="Reflecting is where learning consolidates. Start with today." />
          </div>
        )
      )}

      {editing && (
        <Modal
          title={`Edit · ${formatDate(editing.date)}`}
          onClose={() => setEditId(null)}
          footer={<button className="btn btn-primary" onClick={() => setEditId(null)}>Done</button>}
        >
          {PROMPTS.map((p) => (
            <div className="field" key={p.key as string}>
              <label>{p.label}</label>
              <textarea
                className="textarea"
                style={{ minHeight: 70 }}
                value={(editing[p.key] as string) || ""}
                onChange={(e) => updateLog(editing.id, { [p.key]: e.target.value } as Partial<LogEntry>)}
              />
            </div>
          ))}
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Link skills</label>
            <SkillTagPicker
              selected={editing.skills}
              onToggle={(k) =>
                updateLog(editing.id, {
                  skills: editing.skills.includes(k)
                    ? editing.skills.filter((s) => s !== k)
                    : [...editing.skills, k],
                })
              }
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
