import { useEffect, useRef, useState } from "react";
import { SiteLink } from "../Common.jsx";
import { chapters } from "./chapters.js";
import "./journey.css";

function Sound({ index }) {
  const [context, setContext] = useState(null);
  useEffect(() => {
    if (!context) return;
    return () => { context.close(); };
  }, [context]);
  useEffect(() => {
    if (!context) return;
    // Short, original brass-like interval, played only when sound is enabled.
    const voice = context.createPeriodicWave(new Float32Array(6), new Float32Array([0,1,.41,.26,.12,.04]));
    const group = context.createGain();
    group.connect(context.destination);
    const scale = [196,220,246.94,261.63,293.66,329.63,369.99,392];
    const notes = index === chapters.length - 1 ? [0,2,4,7] : [index%5,(index%5)+2];
    notes.forEach((note,i) => {
      const t = context.currentTime + i*.27 + (chapters[index].year === "1995" ? .8 : 0);
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.setPeriodicWave(voice);
      oscillator.frequency.value = scale[note];
      oscillator.connect(envelope).connect(group);
      envelope.gain.setValueAtTime(0,t);
      envelope.gain.linearRampToValueAtTime(.065,t+.12);
      envelope.gain.exponentialRampToValueAtTime(.0001,t+1.6);
      oscillator.start(t);
      oscillator.stop(t+1.65);
    });
    return () => group.disconnect();
  }, [context,index]);
  if (!window.AudioContext) return null;
  return <button aria-pressed={!!context} onClick={() => setContext(context ? null : new AudioContext())}>
    ♫ &nbsp;{context ? "Desligar som" : "Ligar som"}
  </button>;
}

export default function Journey({ chapter, index, go, setPicture, paused, stage: stageRef }) {
  const lastWheel = useRef(-Infinity);
  useEffect(() => {
    const stage = stageRef.current;
    function travel(e) {
      if (paused || e.ctrlKey || Math.abs(e.deltaY) < 8) return;
      const bottom = stage.scrollHeight - stage.clientHeight;
      if (e.deltaY > 0 ? stage.scrollTop < bottom - 1 : stage.scrollTop > 1) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel.current < 850) return;
      lastWheel.current = now;
      go(index + Math.sign(e.deltaY));
    }
    stage.addEventListener("wheel", travel);
    return () => stage.removeEventListener("wheel", travel);
  }, [index, paused, go, stageRef]);

  return (
    <>
      <div className="ride-tools">
        <span>Nos carris da mina</span>
        <Sound index={index} />
      </div>
      <article key={chapter.id} aria-live="polite">
        <div className="ride-date">{chapter.year}</div>
        <small>{chapter.local}</small>
        <h1>{chapter.titulo}</h1>
        {chapter.texto.map(p => <p key={p}>{p}</p>)}
        <button className="open-exhibit" onClick={() => setPicture(chapter)}>
          <span aria-hidden="true">＋</span> {chapter.legenda}
        </button>
        {index === chapters.length - 1 && <SiteLink to="musicians">Conhecer os músicos</SiteLink>}
      </article>
    </>
  );
}
