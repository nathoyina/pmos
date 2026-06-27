import { useMemo, useState, useEffect } from "react";
import { useStore, currentWeekKey } from "../store/useStore";
import { SKILL_MAP } from "../store/skills";
import { DRILLS, DRILL_MAP } from "../store/drills";
import { activeThisWeek, rankedSkills } from "../lib/progress";
import { isThisWeek, isoWeekKey, startOfWeek } from "../lib/date";
import { ProgressBar, SkillIcon } from "../components/ui/bits";
import { DrillRunner } from "../components/DrillRunner";
import type { Drill, WeeklyReflection } from "../types";

type ReflectionField = "improved" | "fuzzy" | "explainBetter" | "practiceNext";

const REFLECTIONS: { key: ReflectionField; label: string; placeholder: string }[] = [
  { key: "improved", label: "What product judgment improved this week?", placeholder: "A decision or instinct that got sharper..." },
  { key: "fuzzy", label: "What concept still feels fuzzy?", placeholder: "Something you can't yet explain cleanly..." },
  { key: "explainBetter", label: "What could you explain better now?", placeholder: "A topic you've leveled up on..." },
  { key: "practiceNext", label: "What should you deliberately practice next?", placeholder: "Your intention for next week..." },
];

export function WeeklyReview() {
  const data = useStore((s) => s.data);
  const saveReview = useStore((s) => s.saveReview);
  const weekKey = currentWeekKey();
  const [runDrill, setRunDrill] = useState<Drill | null>(null);

  const existing = data.reviews.find((r) => r.weekKey === weekKey);
  const [draft, setDraft] = useState<Omit<WeeklyReflection, "updatedAt">>({
    weekKey,
    improved: existing?.improved ?? "",
    fuzzy: existing?.fuzzy ?? "",
    explainBetter: existing?.explainBetter ?? "",
    practiceNext: existing?.practiceNext ?? "",
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft({
      weekKey,
      improved: existing?.improved ?? "",
      fuzzy: existing?.fuzzy ?? "",
      explainBetter: existing?.explainBetter ?? "",
      practiceNext: existing?.practiceNext ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekKey]);

  const week = useMemo(() => activeThisWeek(data), [data]);
  const ranked = useMemo(() => rankedSkills(data), [data]);

  const weekAttempts = useMemo(
    () => data.attempts.filter((a) => a.completedAt && isThisWeek(a.completedAt)),
    [data.attempts],
  );
  const weekCases = useMemo(
    () => data.caseStudies.filter((c) => isThisWeek(c.updatedAt)),
    [data.caseStudies],
  );

  const strongest = ranked[ranked.length - 1];
  const weakest = ranked[0];
  const needsReview = ranked.filter((s) => s.status === "needs-review");

  const planSkills = useMemo(() => {
    const picks = [...needsReview.map((s) => s.skill)];
    for (const s of ranked) {
      if (picks.length >= 3) break;
      if (!picks.includes(s.skill)) picks.push(s.skill);
    }
    return picks.slice(0, 3);
  }, [ranked, needsReview]);

  function save() {
    saveReview(draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  }

  const totalActivity = week.attempts + week.cases + week.logs + week.prompts;
  const weekStart = startOfWeek();

  return (
    <div className="page">
      <div className="callout" style={{ marginBottom: 22 }}>
        <span className="focus-glyph">◷</span>
        <div>
          <div className="small" style={{ color: "var(--accent-ink)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em", fontSize: 11 }}>
            {isoWeekKey()} · week of {weekStart.toLocaleDateString(undefined, { month: "long", day: "numeric" })}
          </div>
          <h3>This week in review</h3>
          <p className="small muted" style={{ margin: "2px 0 0" }}>
            {totalActivity > 0
              ? `${totalActivity} learning activities logged. Take a few minutes to consolidate.`
              : "Nothing logged yet this week — even one rep is worth reflecting on."}
          </p>
        </div>
      </div>

      <div className="dash-grid">
        <div className="stack">
          <div className="panel">
            <div className="panel-head"><h2>What you practiced</h2><span className="badge">{weekAttempts.length + weekCases.length}</span></div>
            {weekAttempts.length || weekCases.length ? (
              <div className="list">
                {weekAttempts.map((a) => (
                  <div key={a.id} className="list-item">
                    <SkillIcon skill={a.skill} />
                    <div style={{ flex: 1 }}>
                      <div className="li-title" style={{ fontSize: 14 }}>{DRILL_MAP[a.drillId]?.title ?? "Drill"}</div>
                      <div className="small faint">Drill · {SKILL_MAP[a.skill]?.name}</div>
                    </div>
                  </div>
                ))}
                {weekCases.map((c) => (
                  <div key={c.id} className="list-item">
                    <span className="badge" style={{ marginTop: 2 }}>Case</span>
                    <div style={{ flex: 1 }}>
                      <div className="li-title" style={{ fontSize: 14 }}>{c.product || "Untitled case"}</div>
                      <div className="small faint">{c.insight || c.question}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted small">No drills or cases logged this week yet.</p>
            )}
          </div>

          <div className="panel">
            <div className="panel-head"><h2>Reflection</h2>{saved && <span className="badge confident">Saved ✓</span>}</div>
            {REFLECTIONS.map((r) => (
              <div className="field" key={r.key as string}>
                <label>{r.label}</label>
                <textarea
                  className="textarea"
                  style={{ minHeight: 70 }}
                  placeholder={r.placeholder}
                  value={draft[r.key] as string}
                  onChange={(e) => setDraft((d) => ({ ...d, [r.key]: e.target.value }))}
                />
              </div>
            ))}
            <div className="row" style={{ justifyContent: "flex-end" }}>
              <button className="btn btn-primary" onClick={save}>Save weekly review</button>
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="grid grid-2">
            <div className="card stat">
              <div className="stat-value">{week.attempts}</div>
              <div className="stat-label">Drills</div>
            </div>
            <div className="card stat">
              <div className="stat-value">{week.cases}</div>
              <div className="stat-label">Cases</div>
            </div>
            <div className="card stat">
              <div className="stat-value">{week.logs}</div>
              <div className="stat-label">Log entries</div>
            </div>
            <div className="card stat">
              <div className="stat-value">{week.prompts}</div>
              <div className="stat-label">Prompts</div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><h2>Strongest &amp; weakest</h2></div>
            {strongest && (
              <div style={{ marginBottom: 14 }}>
                <div className="row spread" style={{ marginBottom: 5 }}>
                  <span className="small"><span className="badge confident">Strongest</span> &nbsp;{SKILL_MAP[strongest.skill]?.name}</span>
                  <span className="small faint">{strongest.activity.progress}%</span>
                </div>
                <ProgressBar value={strongest.activity.progress} />
              </div>
            )}
            {weakest && (
              <div>
                <div className="row spread" style={{ marginBottom: 5 }}>
                  <span className="small"><span className="badge needs-review">Weakest</span> &nbsp;{SKILL_MAP[weakest.skill]?.name}</span>
                  <span className="small faint">{weakest.activity.progress}%</span>
                </div>
                <ProgressBar value={weakest.activity.progress} />
              </div>
            )}
          </div>

          <div className="panel" style={{ background: "var(--surface-2)" }}>
            <div className="panel-head"><h2>Suggested plan for next week</h2></div>
            <p className="small muted" style={{ marginTop: 0 }}>Focus your reps on these three areas:</p>
            <div className="stack" style={{ gap: 10 }}>
              {planSkills.map((sk) => {
                const drill = DRILLS.find((d) => d.skill === sk);
                return (
                  <div key={sk} className="row spread">
                    <span className="row small" style={{ gap: 8 }}>
                      <span style={{ opacity: 0.8 }}>{SKILL_MAP[sk]?.icon}</span>
                      {SKILL_MAP[sk]?.name}
                    </span>
                    {drill && (
                      <button className="btn btn-sm" onClick={() => setRunDrill(drill)}>▶ Drill</button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {runDrill && <DrillRunner drill={runDrill} onClose={() => setRunDrill(null)} />}
    </div>
  );
}
