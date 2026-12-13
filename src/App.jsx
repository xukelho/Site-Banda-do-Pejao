import BandExperience from "./musicos/App.jsx";
import { MinePreview } from "./mine/MinePreview.jsx";
import { ObjectPreview } from "./objects/ObjectPreview.jsx";

export default function App() {
  const params = new URLSearchParams(location.search);
  if (params.has("modelos")) return <ObjectPreview />;
  if (params.has("mina")) return <MinePreview />;
  const direct = /\/musicos\/(index\.html)?$/.test(location.pathname);
  return <BandExperience initialWall={direct ? 0 : null} />;
}
