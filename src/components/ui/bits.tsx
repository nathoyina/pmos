import type { Confidence, SkillAreaKey, SkillStatus } from "../../types";
import { SKILL_AREAS, SKILL_MAP } from "../../store/skills";
import { STATUS_LABEL } from "../../lib/progress";

export function StatusBadge({ status }: { status: SkillStatus }) {
  return <span className={`badge badge-dot ${status}`}>{STATUS_LABEL[status]}</span>;
}

export function ProgressBar({ value, tall }: { value: number; tall?: boolean }) {
  return (
    <div className={`progress${tall ? " tall" : ""}`}>
      <div className="progress-bar" style={{ width: `${Math.max(2, value)}%` }} />
    </div>
  );
}

export function SkillIcon({ skill, size }: { skill: SkillAreaKey; size?: number }) {
  const area = SKILL_MAP[skill];
  return (
    <span
      className="skill-icon"
      style={size ? { width: size, height: size, fontSize: size * 0.46 } : undefined}
      title={area?.name}
    >
      {area?.icon}
    </span>
  );
}

export function ConfidenceDots({ value }: { value: Confidence }) {
  const n = value === "high" ? 3 : value === "medium" ? 2 : 1;
  return (
    <span className="confidence-dots" title={`Confidence: ${value}`}>
      {[0, 1, 2].map((i) => (
        <i key={i} className={i < n ? "on" : ""} />
      ))}
    </span>
  );
}

export function ConfidencePicker({
  value,
  onChange,
}: {
  value: Confidence;
  onChange: (c: Confidence) => void;
}) {
  const opts: Confidence[] = ["low", "medium", "high"];
  return (
    <div className="seg">
      {opts.map((o) => (
        <button key={o} className={value === o ? "active" : ""} onClick={() => onChange(o)} type="button">
          {o[0].toUpperCase() + o.slice(1)}
        </button>
      ))}
    </div>
  );
}

export function SkillTagPicker({
  selected,
  onToggle,
}: {
  selected: SkillAreaKey[];
  onToggle: (key: SkillAreaKey) => void;
}) {
  return (
    <div className="chip-row">
      {SKILL_AREAS.map((area) => {
        const on = selected.includes(area.key);
        return (
          <button
            key={area.key}
            type="button"
            className={`tag selectable${on ? " selected" : ""}`}
            onClick={() => onToggle(area.key)}
          >
            {area.icon} {area.short}
          </button>
        );
      })}
    </div>
  );
}

export function SkillTags({ skills }: { skills: SkillAreaKey[] }) {
  if (!skills.length) return null;
  return (
    <div className="chip-row">
      {skills.map((s) => (
        <span key={s} className="tag">
          {SKILL_MAP[s]?.icon} {SKILL_MAP[s]?.short}
        </span>
      ))}
    </div>
  );
}

export function EmptyState({ glyph, title, hint }: { glyph: string; title: string; hint?: string }) {
  return (
    <div className="empty">
      <div className="empty-glyph">{glyph}</div>
      <div style={{ marginTop: 8, fontWeight: 500, color: "var(--muted)" }}>{title}</div>
      {hint && <div className="small" style={{ marginTop: 4 }}>{hint}</div>}
    </div>
  );
}
