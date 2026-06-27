import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useStore, TEMPLATE_LABEL } from "../store/useStore";
import { formatDate } from "../lib/date";
import { exportPortfolioJSON, exportPortfolioMarkdown } from "../lib/export";
import { EmptyState, SkillTags } from "../components/ui/bits";

export function Portfolio() {
  const data = useStore((s) => s.data);
  const togglePortfolio = useStore((s) => s.togglePortfolio);
  const [expanded, setExpanded] = useState<string | null>(null);

  const cases = useMemo(
    () => data.caseStudies.filter((c) => c.portfolio).sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)),
    [data.caseStudies],
  );

  const candidates = useMemo(
    () => data.caseStudies.filter((c) => !c.portfolio),
    [data.caseStudies],
  );

  return (
    <div className="page page-narrow">
      <div className="toolbar">
        <div className="row" style={{ gap: 10 }}>
          <button className="btn" onClick={() => exportPortfolioMarkdown(cases)} disabled={!cases.length}>
            ↓ Export Markdown
          </button>
          <button className="btn" onClick={() => exportPortfolioJSON(cases)} disabled={!cases.length}>
            ↓ Export JSON
          </button>
        </div>
        <span className="small faint" style={{ marginLeft: "auto" }}>
          {cases.length} selected piece{cases.length === 1 ? "" : "s"}
        </span>
      </div>

      {cases.length ? (
        <div className="stack">
          {cases.map((c) => {
            const open = expanded === c.id;
            return (
              <article key={c.id} className="panel">
                <div className="row spread" style={{ alignItems: "flex-start" }}>
                  <div style={{ minWidth: 0 }}>
                    <div className="row" style={{ gap: 8, marginBottom: 4 }}>
                      <span className="badge">{TEMPLATE_LABEL[c.template]}</span>
                      <span className="small faint">{formatDate(c.updatedAt)}</span>
                    </div>
                    <h2 className="serif" style={{ fontSize: 22 }}>{c.product || "Untitled case"}</h2>
                    {c.question && <p className="muted" style={{ margin: "4px 0 0" }}>{c.question}</p>}
                  </div>
                  <button
                    className="btn btn-ghost btn-sm"
                    title="Remove from portfolio"
                    onClick={() => togglePortfolio(c.id)}
                    style={{ color: "var(--warn)" }}
                  >
                    ★
                  </button>
                </div>

                <div style={{ marginTop: 14 }}>
                  {c.insight && (
                    <div className="quote" style={{ marginBottom: 12 }}>{c.insight}</div>
                  )}
                  {open && (
                    <div className="stack" style={{ gap: 12 }}>
                      {([
                        ["Observation", c.observation],
                        ["Recommendation", c.recommendation],
                        ["What I learned", c.learned],
                      ] as const)
                        .filter(([, v]) => v?.trim())
                        .map(([label, v]) => (
                          <div key={label}>
                            <div className="small" style={{ fontWeight: 600, color: "var(--muted)" }}>{label}</div>
                            <div style={{ whiteSpace: "pre-wrap" }}>{v}</div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                <div className="row spread" style={{ marginTop: 14 }}>
                  <SkillTags skills={c.skills} />
                  <button className="btn btn-ghost btn-sm" onClick={() => setExpanded(open ? null : c.id)}>
                    {open ? "Show less" : "Read full analysis"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="panel">
          <EmptyState
            glyph="★"
            title="No portfolio pieces yet"
            hint="Mark your strongest case studies as portfolio-worthy to feature them here."
          />
        </div>
      )}

      {candidates.length > 0 && (
        <>
          <h2 className="section-title">Add from your journal</h2>
          <div className="panel">
            <div className="list">
              {candidates.slice(0, 8).map((c) => (
                <div key={c.id} className="list-item">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="li-title">{c.product || "Untitled case"}</div>
                    <div className="small muted" style={{ display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {c.insight || c.observation || c.question}
                    </div>
                  </div>
                  <button className="btn btn-sm" onClick={() => togglePortfolio(c.id)}>☆ Feature</button>
                </div>
              ))}
            </div>
            <div className="small faint" style={{ marginTop: 12 }}>
              Manage all cases in the <Link to="/cases" style={{ color: "var(--accent-ink)" }}>Case Study Journal</Link>.
            </div>
          </div>
        </>
      )}
    </div>
  );
}
