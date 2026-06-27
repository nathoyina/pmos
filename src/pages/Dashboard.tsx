import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../store/useStore";
import { SKILL_AREAS, SKILL_MAP } from "../store/skills";
import { DRILLS, DRILL_MAP } from "../store/drills";
import { activeThisWeek, practiceStreak, rankedSkills, suggestNextSkill } from "../lib/progress";
import { relativeTime } from "../lib/date";
import { DrillRunner } from "../components/DrillRunner";
import { ProgressBar, SkillIcon } from "../components/ui/bits";
import type { Drill } from "../types";

export function Dashboard() {
  const data = useStore((s) => s.data);
  const [runDrill, setRunDrill] = useState<Drill | null>(null);

  const streak = useMemo(() => practiceStreak(data), [data]);
  const week = useMemo(() => activeThisWeek(data), [data]);
  const ranked = useMemo(() => rankedSkills(data), [data]);
  const focus = useMemo(() => suggestNextSkill(data), [data]);

  const focusArea = focus ? SKILL_MAP[focus.skill] : undefined;
  const focusDrill = useMemo(() => {
    if (!focus) return DRILLS[0];
    return DRILLS.find((d) => d.skill === focus.skill) ?? DRILLS[0];
  }, [focus]);

  const suggestedDrills = useMemo(() => {
    const weak = ranked.slice(0, 3).map((s) => s.skill);
    const picks: Drill[] = [];
    for (const skill of weak) {
      const d = DRILLS.find((dr) => dr.skill === skill && !picks.includes(dr));
      if (d) picks.push(d);
    }
    for (const d of DRILLS) {
      if (picks.length >= 4) break;
      if (!picks.includes(d)) picks.push(d);
    }
    return picks.slice(0, 4);
  }, [ranked]);

  const recent = useMemo(() => {
    type Item = { id: string; kind: string; title: string; body: string; when: string; href: string };
    const items: Item[] = [];
    data.logs.forEach((l) =>
      items.push({
        id: l.id,
        kind: "Reflection",
        title: l.clicked ? "What clicked" : "Log entry",
        body: l.clicked || l.practiced || l.confused,
        when: l.createdAt,
        href: "/log",
      }),
    );
    data.attempts
      .filter((a) => a.completedAt && a.reflection)
      .forEach((a) =>
        items.push({
          id: a.id,
          kind: "Drill",
          title: DRILL_MAP[a.drillId]?.title ?? "Practice drill",
          body: a.reflection,
          when: a.completedAt!,
          href: "/drills",
        }),
      );
    data.caseStudies.forEach((c) =>
      items.push({
        id: c.id,
        kind: "Case study",
        title: c.product || "Untitled case",
        body: c.insight || c.observation,
        when: c.updatedAt,
        href: "/cases",
      }),
    );
    return items.sort((a, b) => +new Date(b.when) - +new Date(a.when)).slice(0, 5);
  }, [data]);

  const totalProgress = Math.round(
    ranked.reduce((acc, s) => acc + s.activity.progress, 0) / Math.max(1, ranked.length),
  );

  return (
    <div className="page">
      {/* Focus callout */}
      <div className="callout" style={{ marginBottom: 22 }}>
        <span className="focus-glyph">{focusArea?.icon ?? "◎"}</span>
        <div style={{ flex: 1 }}>
          <div className="small" style={{ color: "var(--accent-ink)", fontWeight: 600, letterSpacing: "0.03em", textTransform: "uppercase", fontSize: 11 }}>
            Today's focus
          </div>
          <h3>{focusArea?.name ?? "Product Sense"}</h3>
          <p className="small muted" style={{ margin: "2px 0 0", maxWidth: 560 }}>
            {focus?.status === "needs-review"
              ? `You flagged ${focusArea?.name} for review. A focused rep will rebuild confidence.`
              : `This is your lowest-momentum area right now. One drill moves it forward.`}
          </p>
          <div className="row" style={{ marginTop: 12, gap: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={() => setRunDrill(focusDrill)}>
              ▶ Start: {focusDrill.title}
            </button>
            <Link className="btn btn-sm" to="/skills">
              View skill map
            </Link>
          </div>
        </div>
      </div>

      {/* Stat row */}
      <div className="grid grid-4" style={{ marginBottom: 22 }}>
        <div className="card stat">
          <div className="stat-value">{streak}<span style={{ fontSize: 15, color: "var(--muted)" }}> day{streak === 1 ? "" : "s"}</span></div>
          <div className="stat-label">Practice streak</div>
          <div className="stat-sub">{streak > 0 ? "Keep it alive today" : "Practice to start one"}</div>
        </div>
        <div className="card stat">
          <div className="stat-value">{totalProgress}<span style={{ fontSize: 15, color: "var(--muted)" }}>%</span></div>
          <div className="stat-label">Overall momentum</div>
          <div className="stat-sub">Across {SKILL_AREAS.length} skill areas</div>
        </div>
        <div className="card stat">
          <div className="stat-value">{week.attempts + week.cases}</div>
          <div className="stat-label">Reps this week</div>
          <div className="stat-sub">{week.attempts} drills · {week.cases} cases</div>
        </div>
        <div className="card stat">
          <div className="stat-value">{data.caseStudies.length}</div>
          <div className="stat-label">Case studies</div>
          <div className="stat-sub">{data.caseStudies.filter((c) => c.portfolio).length} in portfolio</div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="stack">
          {/* Suggested drills */}
          <div className="panel">
            <div className="panel-head">
              <h2>Suggested practice drills</h2>
              <Link className="hint" to="/drills">All drills →</Link>
            </div>
            <div className="grid grid-2">
              {suggestedDrills.map((d) => (
                <div key={d.id} className="tile" style={{ padding: 15 }}>
                  <div className="tile-head">
                    <SkillIcon skill={d.skill} />
                    <span className="badge">{d.minutes}m</span>
                  </div>
                  <div className="tile-title" style={{ fontSize: 14 }}>{d.title}</div>
                  <div className="tile-summary" style={{ fontSize: 12.5 }}>{d.summary}</div>
                  <button className="btn btn-primary btn-sm" style={{ marginTop: 2 }} onClick={() => setRunDrill(d)}>
                    ▶ Start drill
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Recent notes */}
          <div className="panel">
            <div className="panel-head">
              <h2>Recent notes &amp; reflections</h2>
              <Link className="hint" to="/log">Learning log →</Link>
            </div>
            {recent.length ? (
              <div className="list">
                {recent.map((r) => (
                  <Link key={r.id + r.kind} to={r.href} className="list-item" style={{ textDecoration: "none" }}>
                    <span className="badge" style={{ marginTop: 2 }}>{r.kind}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="li-title" style={{ fontSize: 14 }}>{r.title}</div>
                      <div className="small muted" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {r.body}
                      </div>
                    </div>
                    <span className="li-meta" style={{ whiteSpace: "nowrap" }}>{relativeTime(r.when)}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="muted small">No reflections yet — complete a drill or write a log entry.</p>
            )}
          </div>
        </div>

        <div className="stack">
          {/* Weekly review prompt */}
          <div className="panel" style={{ background: "var(--surface-2)" }}>
            <div className="panel-head">
              <h2>Weekly review</h2>
              <span className="badge">◷</span>
            </div>
            <p className="small muted" style={{ marginTop: 0 }}>
              You've logged <strong>{week.attempts + week.cases + week.logs}</strong> activities this
              week. Take five minutes to ask what improved and what still feels fuzzy.
            </p>
            <Link className="btn btn-primary btn-sm" to="/review" style={{ marginTop: 4 }}>
              Start weekly review →
            </Link>
          </div>

          {/* Skill progress */}
          <div className="panel">
            <div className="panel-head">
              <h2>Skill progress</h2>
              <Link className="hint" to="/skills">Map →</Link>
            </div>
            <div className="stack" style={{ gap: 13 }}>
              {ranked
                .slice()
                .sort((a, b) => b.activity.progress - a.activity.progress)
                .map((s) => {
                  const area = SKILL_MAP[s.skill];
                  return (
                    <div key={s.skill}>
                      <div className="row spread" style={{ marginBottom: 5 }}>
                        <span className="small" style={{ fontWeight: 500 }}>
                          <span style={{ opacity: 0.7, marginRight: 6 }}>{area.icon}</span>
                          {area.name}
                        </span>
                        <span className="small faint">{s.activity.progress}%</span>
                      </div>
                      <ProgressBar value={s.activity.progress} />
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
