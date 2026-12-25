import { useEffect, useRef, useState } from "react";
import { Arrow, Dialog } from "../Common.jsx";
import { chapters } from "./chapters.js";
import Album from "./Album.jsx";
import Journey from "./Journey.jsx";
import "./history.css";

function Picture({ chapter, onClose }) {
  const [zoom, setZoom] = useState(false);
  return (
    <Dialog onClose={onClose}>
      <section className="archive-view">
        <h2 id="dialog-title">{chapter.legenda}</h2>
        <div className="archive-scroll">
          <button aria-pressed={zoom} className={zoom ? "zoomed" : ""}
            aria-label={zoom ? "Reduzir" : "Ampliar"} onClick={() => setZoom(!zoom)}>
            <img src={chapter.image} alt={chapter.credito} />
          </button>
        </div>
        <p>{chapter.credito} <a href={chapter.fonte} target="_blank" rel="noreferrer">Fonte oficial ↗</a></p>
      </section>
    </Dialog>
  );
}

function Timeline({ index, go }) {
  const strip = useRef(null);
  useEffect(() => {
    const row = strip.current;
    const button = row.children[index];
    function center() {
      row.scrollLeft = button.offsetLeft + button.clientWidth / 2 - row.clientWidth / 2;
    }
    center();
    window.addEventListener("resize", center);
    return () => window.removeEventListener("resize", center);
  }, [index]);
  return (
    <nav className="chronology" aria-label="Capítulos da história">
      <button aria-label="Capítulo anterior" disabled={!index} onClick={() => go(index - 1)}><Arrow back /></button>
      <div ref={strip}>
        {chapters.map((item, i) => <button key={item.id} aria-current={i === index ? "step" : undefined}
          aria-label={item.year + " · " + item.titulo} onClick={() => go(i)}>{item.year}</button>)}
      </div>
      <button aria-label="Capítulo seguinte" disabled={index === chapters.length - 1} onClick={() => go(index + 1)}><Arrow /></button>
    </nav>
  );
}

// Keep the scene in the same place in the tree, even when the controls change.
export default function History({ mode, index, navigate, picture, setPicture, children }) {
  const [cover, setCover] = useState(false);
  const [direction, setDirection] = useState(0);
  const touch = useRef(null);
  const stage = useRef(null);
  const chapter = chapters[index];
  const album = mode === "album";

  function go(next) {
    if (next < 0 || next >= chapters.length) return;
    setDirection(Math.sign(next - index));
    setCover(false);
    navigate(mode, chapters[next].id);
  }

  useEffect(() => {
    stage.current.scrollTop = 0;
  }, [index, mode]);
  useEffect(() => { setPicture(null); }, [mode, setPicture]);

  useEffect(() => {
    if (!mode || picture) return;
    function keys(e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") go(cover && album ? index : index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
      if (e.key === "Escape") navigate("home");
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [index, picture, cover, mode, navigate]);

  function swipe(e) {
    const start = touch.current;
    if (!start || picture || (cover && album)) return;
    const end = e.changedTouches[0];
    const x = end.clientX - start.clientX;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(end.clientY - start.clientY) * 1.5) go(index - Math.sign(x));
  }

  return (
    <>
      <div className={mode ? "history-stage" : "scene-holder"} ref={stage}
        onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0] : null; }} onTouchEnd={mode ? swipe : undefined}>
        <div className={mode === "carris" ? "journey" : "scene-holder"}>
          <div className={mode === "carris" ? "ride-window" : "scene-holder"}>{children}</div>
          {mode === "carris" && <Journey {...{ chapter, index, go, setPicture, stage }} paused={!!picture} />}
        </div>
        {album && <Album {...{ chapter, index, direction, cover, setCover, setPicture, go }} />}
      </div>
      {mode && <Timeline index={index} go={go} />}
      {mode && picture && <Picture chapter={picture} onClose={() => setPicture(null)} />}
    </>
  );
}
