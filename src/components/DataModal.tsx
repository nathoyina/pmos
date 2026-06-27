import { useRef, useState } from "react";
import { Modal } from "./ui/Modal";
import { useStore } from "../store/useStore";
import { exportJSON, isAppData } from "../lib/export";

export function DataModal({ onClose }: { onClose: () => void }) {
  const data = useStore((s) => s.data);
  const importData = useStore((s) => s.importData);
  const resetData = useStore((s) => s.resetData);
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const counts = {
    skills: data.skills.length,
    cases: data.caseStudies.length,
    attempts: data.attempts.length,
    prompts: data.prompts.length,
    logs: data.logs.length,
  };

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!isAppData(parsed)) {
          setMsg({ kind: "err", text: "That file doesn't look like a PM Learning OS export." });
          return;
        }
        importData(parsed);
        setMsg({ kind: "ok", text: "Data imported successfully." });
      } catch {
        setMsg({ kind: "err", text: "Could not parse the file as JSON." });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <Modal
      title="Your data"
      subtitle="Everything lives locally in your browser. Back it up or move it anytime."
      onClose={onClose}
      footer={
        <>
          <span className="spacer small faint">
            {counts.cases} case studies · {counts.attempts} drills · {counts.logs} log entries
          </span>
          <button className="btn" onClick={onClose}>
            Done
          </button>
        </>
      }
    >
      {msg && (
        <div
          className="callout"
          style={{
            marginBottom: 16,
            background: msg.kind === "ok" ? "var(--good-soft)" : "var(--review-soft)",
            borderColor: "transparent",
            color: msg.kind === "ok" ? "var(--good)" : "var(--review)",
          }}
        >
          <span>{msg.kind === "ok" ? "✓" : "!"}</span>
          <div>{msg.text}</div>
        </div>
      )}

      <div className="grid grid-2" style={{ marginBottom: 18 }}>
        <div className="panel" style={{ padding: 16 }}>
          <h3 style={{ fontSize: 14, marginBottom: 4 }}>Export</h3>
          <p className="small muted" style={{ margin: "0 0 12px" }}>
            Download a full JSON snapshot of all your learning data.
          </p>
          <button className="btn btn-primary" onClick={() => exportJSON(data)}>
            ↓ Export JSON
          </button>
        </div>
        <div className="panel" style={{ padding: 16 }}>
          <h3 style={{ fontSize: 14, marginBottom: 4 }}>Import</h3>
          <p className="small muted" style={{ margin: "0 0 12px" }}>
            Replace current data with a previously exported file.
          </p>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={handleFile} />
          <button className="btn" onClick={() => fileRef.current?.click()}>
            ↑ Import JSON
          </button>
        </div>
      </div>

      <div className="divider" />

      <div className="row spread" style={{ marginTop: 16 }}>
        <div>
          <h3 style={{ fontSize: 14 }}>Reset to sample data</h3>
          <p className="small muted" style={{ margin: "2px 0 0" }}>
            Clears everything and restores the seeded example library.
          </p>
        </div>
        {confirmReset ? (
          <div className="row">
            <button className="btn btn-sm" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={() => {
                resetData();
                setConfirmReset(false);
                setMsg({ kind: "ok", text: "Data reset to sample library." });
              }}
            >
              Confirm reset
            </button>
          </div>
        ) : (
          <button className="btn btn-sm btn-danger" onClick={() => setConfirmReset(true)}>
            Reset
          </button>
        )}
      </div>
    </Modal>
  );
}
