import { Gallery } from "./mine/Gallery.jsx";
import { MinePreview } from "./mine/MinePreview.jsx";
import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { MineScene } from "./MineSceneV3.jsx";
import { ObjectPreview } from "./objects/ObjectPreview";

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

export default function App() {
  if (new URLSearchParams(location.search).has("modelos")) return <ObjectPreview/>;
  return new URLSearchParams(location.search).has("mina") ? <MinePreview /> : <Opening />;
}

function Opening() {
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
    <main className="experience">
      <Canvas
        className="mine-canvas"
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 2.15, 8.5], fov: 48, near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <MineScene started={started} />
        <Gallery onReady={setSceneReady} />
      </Canvas>

      <div className={"vignette " + (started ? "vignette-ready" : "")} aria-hidden="true" />

      {!started ? (
        <LoadingScreen progress={progress} />
      ) : (
        <section className="opening-copy" aria-label="Apresentação">
          <p className="opening-kicker">Uma história que continua a tocar</p>
          <h1>Banda Filarmónica<br /><em>dos Mineiros do Pejão</em></h1>
          <p className="opening-caption">Música, comunidade e tradição.</p>
          <div className="scroll-cue"><span />Explore a nossa história</div>
        </section>
      )}

      <div className={"sound-note " + (started ? "sound-note-visible" : "")}>
        <span className="sound-dot" /> Ouve o silêncio da mina
      </div>
      <div className="corner-mark" aria-hidden="true">MP <span>•</span> PEJÃO</div>
    </main>
  );
}
