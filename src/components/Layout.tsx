import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useStore } from "../store/useStore";
import { DataModal } from "./DataModal";

interface NavItem {
  to: string;
  label: string;
  glyph: string;
  title: string;
  subtitle: string;
}

const NAV: NavItem[] = [
  { to: "/", label: "Dashboard", glyph: "◈", title: "Dashboard", subtitle: "Your learning cockpit for today" },
  { to: "/skills", label: "Skill Map", glyph: "◎", title: "Skill Map", subtitle: "Where your PM judgment stands" },
  { to: "/drills", label: "Practice Drills", glyph: "⚑", title: "Practice Drills", subtitle: "Deliberate reps for product thinking" },
  { to: "/cases", label: "Case Studies", glyph: "❡", title: "Case Study Journal", subtitle: "Teardowns, critiques, and analyses" },
  { to: "/prompts", label: "Prompt Library", glyph: "✶", title: "Prompt Library", subtitle: "Provocations to sharpen your thinking" },
  { to: "/log", label: "Learning Log", glyph: "✎", title: "Learning Log", subtitle: "What you practiced, what clicked" },
  { to: "/portfolio", label: "Portfolio", glyph: "★", title: "Portfolio", subtitle: "Your best product analysis" },
  { to: "/review", label: "Weekly Review", glyph: "◷", title: "Weekly Review", subtitle: "Reflect, assess, and plan ahead" },
];

export function Layout() {
  const location = useLocation();
  const theme = useStore((s) => s.theme);
  const toggleTheme = useStore((s) => s.toggleTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dataOpen, setDataOpen] = useState(false);

  const active = NAV.find((n) => n.to === location.pathname) ?? NAV[0];

  return (
    <div className="app-shell">
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar${menuOpen ? " open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">◎</div>
          <div>
            <div className="brand-name">PM Learning OS</div>
            <div className="brand-sub">Deliberate practice</div>
          </div>
        </div>

        <div className="nav-section">Practice</div>
        {NAV.slice(0, 5).map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.to === "/"}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            <span className="glyph">{n.glyph}</span>
            {n.label}
          </NavLink>
        ))}

        <div className="nav-section">Reflect</div>
        {NAV.slice(5).map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            <span className="glyph">{n.glyph}</span>
            {n.label}
          </NavLink>
        ))}

        <div className="sidebar-foot">
          <button className="btn btn-ghost" style={{ justifyContent: "flex-start" }} onClick={toggleTheme}>
            <span className="glyph" style={{ width: 20 }}>{theme === "light" ? "☾" : "☀"}</span>
            {theme === "light" ? "Dark mode" : "Light mode"}
          </button>
          <button className="btn btn-ghost" style={{ justifyContent: "flex-start" }} onClick={() => setDataOpen(true)}>
            <span className="glyph" style={{ width: 20 }}>⤓</span>
            Data &amp; backup
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="row">
            <button className="btn icon-btn menu-btn" onClick={() => setMenuOpen(true)} aria-label="Menu">
              ☰
            </button>
            <div className="topbar-title">
              <h1>{active.title}</h1>
              <p className="hide-sm">{active.subtitle}</p>
            </div>
          </div>
        </header>
        <Outlet />
      </div>

      {dataOpen && <DataModal onClose={() => setDataOpen(false)} />}
    </div>
  );
}
