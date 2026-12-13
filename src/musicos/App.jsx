import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { MineScene } from "../MineSceneV3.jsx";
import { Navigation } from "./Navigation.jsx";
import { Gallery } from "../mine/Gallery.jsx";
import { PortraitWall } from "./PortraitWall.jsx";
import { createGallery } from "./gallery.js";

function LoadingScreen({ progress }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <div className="loader-mark" aria-hidden="true">MP</div>
      <p className="loader-kicker">Banda Filarmónica dos Mineiros do Pejão</p>
      <div className="loader-track" aria-label={"A preparar a experiência: " + progress + "%"}>
        <span style={{ transform: "scaleX(" + progress / 100 + ")" }} />
      </div>
      <p className="loader-number">{String(progress).padStart(2, "0")}<span>%</span></p>
      <p className="loader-note">A acender a memória da mina</p>
    </div>
  );
}

export default function App({ initialWall = null }) {
  const [gallery, setGallery] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const url = import.meta.env.BASE_URL + "musicos/lista.json";
      const response = await fetch(url, { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error("HTTP " + response.status);
      setGallery(createGallery(await response.json()));
    }
    load().catch(reason => {
      if (controller.signal.aborted) return;
      console.error("Erro ao carregar os músicos", reason);
      setError(true);
      setGallery(createGallery([]));
    });
    return () => controller.abort();
  }, []);

  if (!gallery) return <LoadingScreen progress={0} />;
  return <Experience gallery={gallery} initialWall={initialWall} error={error} />;
}

function Experience({ gallery, initialWall, error }) {
  const { walls, frames } = gallery;
  const [selected, setSelected] = useState(walls.length ? initialWall : null);
  const [profile, setProfile] = useState(null);
  const [hover, setHover] = useState(null);
  const [focus, setFocus] = useState(null);

  function openProfile(member) {
    setSelected(member.wall);
    setProfile(member);
    setHover(null);
  }

  const [sceneReady, setSceneReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!sceneReady) return undefined;
    const start = performance.now();
    let frame;
    const advance = (now) => {
      const next = Math.min(100, Math.round(((now - start) / 2200) * 100));
      setProgress(next);
      if (next < 100) {
        frame = requestAnimationFrame(advance);
      } else {
        window.setTimeout(() => setStarted(true), 320);
      }
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [sceneReady]);

  return (
    <main className={selected === null ? "experience" : "experience touring"}>
      <div className="scene" style={{ cursor: hover ? "pointer" : "auto" }}>
        <Canvas
          className="mine-canvas"
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [0, 2.15, 8.5], fov: 48, near: 0.1, far: 60 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <Gallery frames={frames} onReady={setSceneReady} />
          <MineScene started={started} focusPoint={walls[selected]?.position} />
          {walls.length > 0 && <PortraitWall walls={walls} selected={selected} onOpen={openProfile} onHover={setHover}
            highlight={focus?.id ?? profile?.id} />}
        </Canvas>

        <div className={"vignette " + (started ? "vignette-ready" : "")} aria-hidden="true" />
      </div>

      {!started ? (
        <LoadingScreen progress={progress} />
      ) : (
        <Navigation gallery={gallery} error={error} selected={selected} onSelect={setSelected} profile={profile}
          onOpen={openProfile} onClose={() => setProfile(null)} onFocus={setFocus}
          active={focus ?? hover} />
      )}
    </main>
  );
}
