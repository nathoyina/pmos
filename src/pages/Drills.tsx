import { useMemo, useState } from "react";
import { useStore } from "../store/useStore";
import { SKILL_AREAS, SKILL_MAP } from "../store/skills";
import { DRILLS, DRILL_MAP } from "../store/drills";
import { relativeTime } from "../lib/date";
import { DrillRunner } from "../components/DrillRunner";
import { Modal } from "../components/ui/Modal";
import { EmptyState, SkillIcon } from "../components/ui/bits";
import type { Drill, SkillAreaKey } from "../types";

export function Drills() {
  const data = useStore((s) => s.data);
  const deleteAttempt = useStore((s) => s.deleteAttempt);
  const [runDrill, setRunDrill] = useState<Drill | null>(null);
  const [skill, setSkill] = useState<SkillAreaKey | "all">("all");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"library" | "history">("library");
  const [viewAttempt, setViewAttempt] = useState<string | null>(null);

  const all = useMemo(() => [...data.customDrills, ...DRILLS], [data.customDrills]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((d) => {
      if (skill !== "all" && d.skill !== skill) return false;
      if (q && !`${d.title} ${d.summary}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [all, skill, query]);

  const completed = useMemo(
    () => data.attempts.filter((a) => a.completedAt).sort((a, b) => +new Date(b.completedAt!) - +new Date(a.completedAt!)),
    [data.attempts],
  );

  const attempt = viewAttempt ? data.attempts.find((a) => a.id === viewAttempt) : undefined;
  const attemptDrill = attempt ? DRILL_MAP[attempt.drillId] ?? data.customDrills.find((d) => d.id === attempt.drillId) : undefined;

  return (
    <div className="page">
      <div className="toolbar">
        <div className="seg">
          <button className={tab === "library" ? "active" : ""} onClick={() => setTab("library")}>
            Drill library
          </button>
          <button className={tab === "history" ? "active" : ""} onClick={() => setTab("history")}>
            History ({completed.length})
          </button>
        </div>
        {tab === "library" && (
          <>
            <div className="search">
              <span className="search-icon">⌕</span>
              <input
                className="input"
                placeholder="Search drills..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select className="select" style={{ width: "auto" }} value={skill} onChange={(e) => setSkill(e.target.value as SkillAreaKey | "all")}>
              <option value="all">All skills</option>
              {SKILL_AREAS.map((a) => (
                <option key={a.key} value={a.key}>{a.name}</option>
              ))}
            </select>
          </>
        )}
      </div>

      {tab === "library" ? (
        <div className="tile-grid">
          {filtered.map((d) => (
            <div key={d.id} className="tile">
              <div className="tile-head">
                <SkillIcon skill={d.skill} />
                <span className="badge">{d.minutes}m</span>
              </div>
              <div className="tile-title">{d.title}</div>
              <div className="tile-summary">{d.summary}</div>
              <div className="tile-foot">
                <span className="small faint">{SKILL_MAP[d.skill]?.name}</span>
                <button className="btn btn-primary btn-sm" onClick={() => setRunDrill(d)}>
                  ▶ Start
                </button>
              </div>
            </div>
          ))}
          {!filtered.length && <EmptyState glyph="⚑" title="No drills match" hint="Try a different skill or search." />}
        </div>
      ) : (
        <div className="panel">
          {completed.length ? (
            <div className="list">
              {completed.map((a) => {
                const d = DRILL_MAP[a.drillId] ?? data.customDrills.find((cd) => cd.id === a.drillId);
                return (
                  <div key={a.id} className="list-item">
                    <SkillIcon skill={a.skill} />
                    <div style={{ flex: 1, minWidth: 0 }} onClick={() => setViewAttempt(a.id)} role="button" className="clickable">
                      <div className="li-title">{d?.title ?? "Drill"}</div>
                      <div className="small muted" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", cursor: "pointer" }}>
                        {a.reflection || a.response || "No notes recorded."}
                      </div>
                    </div>
                    <div className="row" style={{ gap: 8 }}>
                      <span className="li-meta" style={{ whiteSpace: "nowrap" }}>{relativeTime(a.completedAt)}</span>
                      <button className="btn btn-ghost btn-sm" onClick={() => setViewAttempt(a.id)}>View</button>
                      <button className="btn btn-ghost btn-sm btn-danger" onClick={() => deleteAttempt(a.id)}>✕</button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState glyph="✎" title="No completed drills yet" hint="Finish a drill and it shows up here." />
          )}
        </div>
      )}

      {runDrill && <DrillRunner drill={runDrill} onClose={() => setRunDrill(null)} />}

      {attempt && attemptDrill && (
        <Modal
          title={attemptDrill.title}
          subtitle={`${SKILL_MAP[attempt.skill]?.name} · completed ${relativeTime(attempt.completedAt)}`}
          onClose={() => setViewAttempt(null)}
          footer={<button className="btn btn-primary" onClick={() => setViewAttempt(null)}>Close</button>}
        >
          <div className="field">
            <label>Prompt</label>
            <div className="quote">{attemptDrill.prompt}</div>
          </div>
          <div className="field">
            <label>Your work</label>
            <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{attempt.response || <span className="faint">No response.</span>}</p>
          </div>
          {attempt.reflection && (
            <div className="field" style={{ marginBottom: 0 }}>
              <label>What clicked</label>
              <div className="quote">{attempt.reflection}</div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
