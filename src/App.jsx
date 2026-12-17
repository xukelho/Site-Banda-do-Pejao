import { lazy, Suspense } from "react";

const BandExperience = lazy(() => import("./musicos/App.jsx"));
const Calendar = lazy(() => import("./calendario/Calendar.jsx"));
const MinePreview = lazy(() => import("./mine/MinePreview.jsx").then(m => ({ default: m.MinePreview })));
const ObjectPreview = lazy(() => import("./objects/ObjectPreview.jsx").then(m => ({ default: m.ObjectPreview })));

function Route() {
  const params = new URLSearchParams(location.search);
  if (params.has("modelos")) return <ObjectPreview />;
  if (params.has("mina")) return <MinePreview />;
  if (/\/calendario(?:\/(?:index\.html)?)?$/.test(location.pathname)) return <Calendar />;
  const direct = /\/musicos\/(index\.html)?$/.test(location.pathname);
  return <BandExperience initialWall={direct ? 0 : null} />;
}

export default function App() {
  return <Suspense fallback={null}><Route /></Suspense>;
}
