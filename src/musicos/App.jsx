import { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import crest from "../brasao.png";
import { displays, sections } from "../arquivo/sections.js";
import Exhibit from "../arquivo/Exhibit.jsx";
import { Topbar } from "../Common.jsx";
import { MineScene } from "../MineSceneV3.jsx";
import { Navigation } from "./Navigation.jsx";
import { Gallery } from "../mine/Gallery.jsx";
import { PortraitWall } from "./PortraitWall.jsx";
import { createGallery } from "./gallery.js";
import CalendarBoard from "../calendario/CalendarBoard.jsx";
import { calendarStop } from "../mine/cameraMotion.js";
import Calendar from "../calendario/Calendar.jsx";
import History from "../historia/History.jsx";
import Tracks from "../historia/Tracks.jsx";
import { chapters } from "../historia/chapters.js";
import { trackLayout } from "../historia/trackLayout.js";

// Software WebGL can spend seconds per frame on the three cube shadow maps.
function configureRenderer({ gl, setDpr }) {
  const context = gl.getContext();
  const info = context.getExtension("WEBGL_debug_renderer_info");
  if (info && /SwiftShader|llvmpipe|software renderer/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL))) {
    gl.shadowMap.enabled = false;
    setDpr(.8);
  }
}

function LoadingScreen() {
  const progress = useProgress(state => Math.round(state.progress));
  return (
    <div className="loader" role="status" aria-live="polite">
      <img className="loader-mark" src={crest} alt="" />
      <p className="loader-kicker">Banda Filarmónica dos Mineiros do Pejão</p>
      <div className="loader-track" aria-label={"A preparar a experiência: " + progress + "%"}>
        <span style={{ transform: "scaleX(" + progress / 100 + ")" }} />
      </div>
      <p className="loader-number">{progress}%</p>
      <p className="loader-note">A acender a memória da mina</p>
    </div>
  );
}

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function App({ section, navigate, index }) {
  const travel = useRef(section === "carris" ? 1 : 0);
  const paper = useRef(null);
  const [failed, setFailed] = useState(false);
  const [gallery, setGallery] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [software, setSoftware] = useState(false);
  const [started, setStarted] = useState(false);
  const [wall, setWall] = useState(0);
  const [profile, setProfile] = useState(null);
  const [hover, setHover] = useState(null);
  const [focus, setFocus] = useState(null);
  const [picture, setPicture] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const url = import.meta.env.BASE_URL + "musicos/lista.json";
      const response = await fetch(url, { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error("HTTP " + response.status);
      setGallery(createGallery(await response.json()));
      setError(false);
    }
    load().catch(reason => {
      if (controller.signal.aborted) return;
      console.error("Erro ao carregar os músicos", reason);
      setError(true);
      setGallery(createGallery([]));
    });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    setFocus(null);
    setHover(null);
    if (section !== "musicians") setProfile(null);
  }, [section]);

  const layout = useMemo(() => gallery && trackLayout(gallery.frames, chapters.length), [gallery]);
  const historyMode = section === "carris" || section === "album" ? section : null;
  const display = displays[sections[section]?.display];
  const agenda = section === "agenda";
  const ride = section === "carris";
  const selected = section === "musicians" && gallery?.walls.length ? wall : null;
  const touring = section === "home" || section === "musicians";
  const className = historyMode ? "history " + historyMode
    : display ? "visiting" : agenda ? "in-agenda" : selected === null ? "" : "touring";

  function select(next) {
    if (next !== null) setWall(next);
    navigate(next === null ? "home" : "musicians");
  }

  function openProfile(member) {
    if (!touring) return;
    select(member.wall);
    setProfile(member);
    setHover(null);
  }

  const fallback = ride ? (
    <button className="still-frame" onClick={() => setPicture(chapters[index])}>
      <img alt={chapters[index].legenda} src={chapters[index].image}/>
    </button>
  ) : null;

  return (
    <main className={"experience " + className} data-fallback={failed || undefined}>
      {started && <Topbar />}
      <History mode={historyMode} index={index} navigate={navigate} picture={picture} setPicture={setPicture}>
        <div className="scene" style={{ cursor: touring && hover ? "pointer" : "auto" }}>
          {gallery && (
            <SceneBoundary onFailure={() => { setFailed(true); setStarted(true); }} fallback={fallback}>
              <Canvas
                className="mine-canvas" shadows={!software} frameloop="demand"
                style={{ position: "absolute", height: "100dvh", top: selected !== null ? "calc(-1 * var(--bar))" : 0 }}
                onCreated={state => {
                  configureRenderer(state);
                  setSoftware(!state.gl.shadowMap.enabled);
                }}
                dpr={software ? .8 : [1, 1.5]}
                camera={{ position: [0, 2.15, 8.5], fov: 48, near: 0.1, far: 60 }}
                gl={{ antialias: true, powerPreference: "high-performance" }}
              >
                <Gallery travel={travel} frames={layout.frames} lamps={layout.lamps} onReady={setStarted} />
                <MineScene travel={travel} started={started} focusPoint={gallery.walls[selected]?.position}
                  stop={ride ? layout.stops[index] : agenda ? calendarStop : display ?? null} touring={touring} software={software} />
                {gallery.walls.length > 0 && <PortraitWall walls={gallery.walls} selected={selected}
                  onOpen={openProfile} onHover={setHover} highlight={focus?.id ?? profile?.id} />}
                <CalendarBoard paper={paper} onOpen={section === "home" ? () => navigate("agenda") : undefined} />
                <Tracks travel={travel} stops={layout.stops} index={ride ? index : null} setPicture={setPicture} />
              </Canvas>
            </SceneBoundary>
          )}
          <Calendar active={agenda} paper={paper} fallback={failed} />
          <div className={"vignette " + (started ? "vignette-ready" : "")} aria-hidden="true" />
        </div>
      </History>
      {display && <Exhibit section={section} navigate={navigate} />}
      {!started && <LoadingScreen />}
      {started && touring && (
        <Navigation gallery={gallery} error={error} retry={() => setAttempt(n => n + 1)}
          selected={selected} onSelect={select} profile={profile}
          onOpen={openProfile} onClose={() => setProfile(null)} onFocus={setFocus}
          active={focus ?? hover} />
      )}
    </main>
  );
}
