import { useEffect } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { SkillMap } from "./pages/SkillMap";
import { Drills } from "./pages/Drills";
import { CaseStudies } from "./pages/CaseStudies";
import { Prompts } from "./pages/Prompts";
import { LearningLog } from "./pages/LearningLog";
import { Portfolio } from "./pages/Portfolio";
import { WeeklyReview } from "./pages/WeeklyReview";
import { useStore } from "./store/useStore";

export default function App() {
  const theme = useStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="skills" element={<SkillMap />} />
          <Route path="drills" element={<Drills />} />
          <Route path="cases" element={<CaseStudies />} />
          <Route path="prompts" element={<Prompts />} />
          <Route path="log" element={<LearningLog />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="review" element={<WeeklyReview />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
