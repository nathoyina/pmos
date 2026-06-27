import { useMemo, useState } from "react";
import { useStore } from "../store/useStore";
import { SKILL_AREAS, SKILL_MAP } from "../store/skills";
import { DRILLS } from "../store/drills";
import { skillActivity, STATUS_LABEL, STATUS_ORDER } from "../lib/progress";
import { relativeTime } from "../lib/date";
import { Modal } from "../components/ui/Modal";
import { DrillRunner } from "../components/DrillRunner";
import {
  ConfidenceDots,
  ConfidencePicker,
  ProgressBar,
  StatusBadge,
} from "../components/ui/bits";
import type { Confidence, Drill, SkillAreaKey, SkillStatus } from "../types";

export function SkillMap() {
  const data = useStore((s) => s.data);
  const updateSkill = useStore((s) => s.updateSkill);
  const [editing, setEditing] = useState<SkillAreaKey | null>(null);
  const [runDrill, setRunDrill] = useState<Drill | null>(null);
  const [filter, setFilter] = useState<SkillStatus | "all">("all");

  const skills = useMemo(() => {
    return SKILL_AREAS.filter((area) => {
      if (filter === "all") return true;
      const s = data.skills.find((sk) => sk.key === area.key);
      return s?.status === filter;
    }).map((area) => {
      const s = data.skills.find((sk) => sk.key === area.key)!;
      return { area, skill: s, activity: skillActivity(area.key, data) };
    });
  }, [data, filter]);

  const editSkill = editing ? data.skills.find((s) => s.key === editing) : undefined;
  const editArea = editing ? SKILL_MAP[editing] : undefined;
  const editActivity = editing ? skillActivity(editing, data) : undefined;

  const counts = STATUS_ORDER.map((st) => ({
    st,
    n: data.skills.filter((s) => s.status === st).length,
  }));

  return (
    <div className="page">
      <div className="toolbar">
        <div className="seg">
          <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>
            All
          </button>
          {STATUS_ORDER.map((st) => (
            <button key={st} className={filter === st ? "active" : ""} onClick={() => setFilter(st)}>
              {STATUS_LABEL[st]}
            </button>
          ))}
        </div>
        <div className="row row-wrap small faint" style={{ marginLeft: "auto", gap: 14 }}>
          {counts.map((c) => (
            <span key={c.st}>
              <strong style={{ color: "var(--ink)" }}>{c.n}</strong> {STATUS_LABEL[c.st].toLowerCase()}
            </span>
          ))}
        </div>
      </div>

      <div className="tile-grid">
        {skills.map(({ area, skill, activity }) => {
          const nextDrill = DRILLS.find((d) => d.skill === area.key);
          return (
            <div key={area.key} className="skill-card">
              <div className="skill-card-head">
                <span className="skill-icon" style={{ width: 40, height: 40, fontSize: 19 }}>
                  {area.icon}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600 }}>{area.name}</div>
                  <div className="small faint" style={{ display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {area.description}
                  </div>
                </div>
              </div>

              <div>
                <div className="row spread" style={{ marginBottom: 6 }}>
                  <StatusBadge status={skill.status} />
                  <span className="small faint">{activity.progress}%</span>
                </div>
                <ProgressBar value={activity.progress} />
              </div>

              <div className="skill-meta">
                <span>
                  {activity.attempts} drills · {activity.cases} cases · {activity.reflections} notes
                </span>
                <ConfidenceDots value={skill.confidence} />
              </div>

              <div className="row" style={{ gap: 8, marginTop: 2 }}>
                {nextDrill && (
                  <button className="btn btn-sm btn-primary" onClick={() => setRunDrill(nextDrill)}>
                    ▶ Practice
                  </button>
                )}
                <button className="btn btn-sm" onClick={() => setEditing(area.key)}>
                  Details
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {editing && editSkill && editArea && editActivity && (
        <Modal
          title={editArea.name}
          subtitle={editArea.description}
          onClose={() => setEditing(null)}
          wide
          footer={
            <button className="btn btn-primary" onClick={() => setEditing(null)}>
              Done
            </button>
          }
        >
          <div className="grid grid-2" style={{ alignItems: "start", gap: 22 }}>
            <div>
              <div className="field">
                <label>Status</label>
                <span className="sub">Where are you with this skill right now?</span>
                <div className="chip-row">
                  {STATUS_ORDER.map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`tag selectable${editSkill.status === st ? " selected" : ""}`}
                      onClick={() => updateSkill(editing, { status: st })}
                    >
                      {STATUS_LABEL[st]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label>Confidence</label>
                <ConfidencePicker
                  value={editSkill.confidence}
                  onChange={(c: Confidence) => updateSkill(editing, { confidence: c })}
                />
              </div>

              <div className="field" style={{ marginBottom: 0 }}>
                <label>Notes</label>
                <span className="sub">Your private take on this skill.</span>
                <textarea
                  className="textarea"
                  value={editSkill.notes}
                  placeholder="What's working, what to watch for..."
                  onChange={(e) => updateSkill(editing, { notes: e.target.value })}
                />
                <span className="small faint">Updated {relativeTime(editSkill.updatedAt)}</span>
              </div>
            </div>

            <div>
              <div className="panel" style={{ padding: 16, marginBottom: 16, background: "var(--surface-2)", border: 0 }}>
                <div className="row spread">
                  <div>
                    <div className="stat-value" style={{ fontSize: 26 }}>{editActivity.progress}%</div>
                    <div className="small faint">Momentum from practice</div>
                  </div>
                  <span className="skill-icon" style={{ width: 40, height: 40, fontSize: 19 }}>{editArea.icon}</span>
                </div>
                <div style={{ marginTop: 12 }}>
                  <ProgressBar value={editActivity.progress} tall />
                </div>
                <div className="row" style={{ marginTop: 12, gap: 18 }}>
                  <span className="small"><strong>{editActivity.attempts}</strong> <span className="faint">drills</span></span>
                  <span className="small"><strong>{editActivity.cases}</strong> <span className="faint">cases</span></span>
                  <span className="small"><strong>{editActivity.reflections}</strong> <span className="faint">notes</span></span>
                </div>
              </div>

              <div className="field" style={{ marginBottom: 0 }}>
                <label>Suggested next exercises</label>
                <div className="stack" style={{ gap: 8, marginTop: 4 }}>
                  {editArea.suggestedExercises.map((ex, i) => (
                    <div key={i} className="list-item" style={{ padding: "9px 0", alignItems: "center" }}>
                      <span className="faint small" style={{ width: 14 }}>{i + 1}</span>
                      <span className="small" style={{ flex: 1 }}>{ex}</span>
                    </div>
                  ))}
                </div>
                {DRILLS.find((d) => d.skill === editing) && (
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: 12 }}
                    onClick={() => {
                      const d = DRILLS.find((dr) => dr.skill === editing)!;
                      setEditing(null);
                      setRunDrill(d);
                    }}
                  >
                    ▶ Start a drill for this skill
                  </button>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {runDrill && <DrillRunner drill={runDrill} onClose={() => setRunDrill(null)} />}
    </div>
  );
}
