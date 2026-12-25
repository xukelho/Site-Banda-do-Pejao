import { sections } from "./arquivo/sections.js";
import { lazy, Suspense, useEffect, useState } from "react";
import { Routing } from "./Common.jsx";
import { readRoute, routeUrl } from "./navigation.js";
import { chapters } from "./historia/chapters.js";

const BandExperience = lazy(() => import("./musicos/App.jsx"));
const MinePreview = lazy(() => import("./mine/MinePreview.jsx").then(m => ({ default: m.MinePreview })));
const ObjectPreview = lazy(() => import("./objects/ObjectPreview.jsx").then(m => ({ default: m.ObjectPreview })));
const base = import.meta.env.BASE_URL;
const titles = {
  home: "Banda Filarmónica dos Mineiros do Pejão",
  musicians: "Músicos · Banda do Pejão",
  agenda: "Agenda · Banda do Pejão",
  carris: "Nos carris da mina · Banda do Pejão",
  album: "Álbum de memórias · Banda do Pejão",
};

function Site() {
  const [route, setRoute] = useState(() => readRoute(location, base));
  const { section, chapter } = route;
  const index = Math.max(0, chapters.findIndex(item => item.id === chapter));

  useEffect(() => {
    function restore() {
      const next = readRoute(location, base);
      setRoute(previous => ({
        ...next,
        chapter: ["carris", "album"].includes(next.section) ? next.chapter : previous.chapter,
      }));
    }
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, []);
  useEffect(() => { document.title = titles[section] ?? sections[section].title + " · Banda do Pejão"; }, [section]);

  function navigate(next, id = chapter) {
    if (section === next && id === chapter) return;
    const url = routeUrl(base, next, id);
    if (section === next) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
    setRoute({ section: next, chapter: id });
  }

  return (
    <Routing.Provider value={{ section, chapter, navigate }}>
      <BandExperience section={section} navigate={navigate} index={index} />
    </Routing.Provider>
  );
}

export default function App() {
  const params = new URLSearchParams(location.search);
  return (
    <Suspense fallback={null}>
      {params.has("modelos") ? <ObjectPreview /> : params.has("mina") ? <MinePreview /> : <Site />}
    </Suspense>
  );
}
