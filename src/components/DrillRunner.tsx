import { useRef, useState } from "react";
import { Modal } from "./ui/Modal";
import { SkillIcon } from "./ui/bits";
import { useStore } from "../store/useStore";
import { SKILL_MAP } from "../store/skills";
import type { Drill } from "../types";

export function DrillRunner({ drill, onClose }: { drill: Drill; onClose: () => void }) {
  const startAttempt = useStore((s) => s.startAttempt);
  const saveAttempt = useStore((s) => s.saveAttempt);
  const completeAttempt = useStore((s) => s.completeAttempt);
  const addCaseStudy = useStore((s) => s.addCaseStudy);

  // The attempt is created lazily on first save/complete, never on open, so
  // simply browsing a drill never leaves an empty record behind.
  const attemptIdRef = useRef<string | null>(null);
  const [response, setResponse] = useState("");
  const [reflection, setReflection] = useState("");
  const [done, setDone] = useState(false);

  const area = SKILL_MAP[drill.skill];

  function ensureAttempt(): string {
    if (!attemptIdRef.current) attemptIdRef.current = startAttempt(drill);
    return attemptIdRef.current;
  }

  function persist(next?: { response?: string; reflection?: string }) {
    const r = next?.response ?? response;
    const ref = next?.reflection ?? reflection;
    if (!attemptIdRef.current && !r.trim() && !ref.trim()) return;
    saveAttempt(ensureAttempt(), { response: r, reflection: ref });
  }

  function finish() {
    const id = ensureAttempt();
    saveAttempt(id, { response, reflection });
    completeAttempt(id);
    setDone(true);
  }

  function saveToJournal() {
    addCaseStudy({
      template: drill.format === "teardown" ? "teardown" : drill.format === "metrics" ? "metric-analysis" : drill.format === "critique" ? "ux-critique" : "blank",
      product: "",
      question: drill.prompt,
      observation: response,
      insight: "",
      recommendation: "",
      learned: reflection,
      skills: [drill.skill],
      confidence: "medium",
      portfolio: false,
    });
    onClose();
  }

  if (done) {
    return (
      <Modal
        title="Nice rep."
        subtitle="This practice now counts toward your skill progress."
        onClose={onClose}
        footer={
          <>
            <button className="btn btn-ghost spacer" onClick={saveToJournal}>
              Save as case study
            </button>
            <button className="btn btn-primary" onClick={onClose}>
              Done
            </button>
          </>
        }
      >
        <div className="callout" style={{ marginBottom: 16 }}>
          <span className="focus-glyph">{area?.icon}</span>
          <div>
            <h3>{drill.title}</h3>
            <p className="small muted" style={{ margin: 0 }}>
              Logged under <strong>{area?.name}</strong>. Want to develop it further? Turn it into a
              full case study.
            </p>
          </div>
        </div>
        {reflection && (
          <div className="field">
            <label>Your reflection</label>
            <div className="quote">{reflection}</div>
          </div>
        )}
      </Modal>
    );
  }

  return (
    <Modal
      title={drill.title}
      subtitle={`${area?.name} · about ${drill.minutes} min`}
      onClose={() => { persist(); onClose(); }}
      wide
      footer={
        <>
          <button className="btn btn-ghost spacer" onClick={() => { persist(); onClose(); }}>
            Save &amp; close
          </button>
          <button className="btn btn-primary" onClick={finish} disabled={!response.trim()}>
            Complete drill
          </button>
        </>
      }
    >
      <div className="grid" style={{ gridTemplateColumns: "1fr", gap: 18 }}>
        <div className="panel" style={{ padding: 16, background: "var(--surface-2)", border: 0 }}>
          <div className="row" style={{ gap: 10, marginBottom: 10 }}>
            <SkillIcon skill={drill.skill} />
            <div>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>How to run this</div>
              <div className="small faint">{drill.summary}</div>
            </div>
          </div>
          <ol style={{ margin: "8px 0 0", paddingLeft: 20, lineHeight: 1.7 }} className="small">
            {drill.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>

        <div className="field" style={{ margin: 0 }}>
          <label>Prompt</label>
          <div className="quote">{drill.prompt}</div>
        </div>

        <div className="field" style={{ margin: 0 }}>
          <label>Your work</label>
          <span className="sub">Write your analysis here. This is where the thinking happens.</span>
          <textarea
            className="textarea writing"
            placeholder="Work through the drill..."
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            onBlur={() => persist()}
            autoFocus
          />
        </div>

        <div className="field" style={{ margin: 0 }}>
          <label>What clicked? (optional)</label>
          <span className="sub">One reusable principle or insight you want to remember.</span>
          <textarea
            className="textarea"
            placeholder="The one thing I'll carry forward..."
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            onBlur={() => persist()}
          />
        </div>
      </div>
    </Modal>
  );
}
