import { useEffect, useRef } from "react";
import { gallery } from "./gallery.js";

const number = value => String(value).padStart(2, "0");

function Arrow({ back = false }) {
  return <svg width="26" height="20" viewBox="0 0 26 20" fill="none" stroke="currentColor" aria-hidden="true">
    <path transform={back ? "rotate(180 13 10)" : undefined} d="M1 10h23m-8-8 8 8-8 8" />
  </svg>;
}

export function Navigation({ selected, onSelect }) {
  const home = selected === null;
  const last = gallery.length - 1;
  const wheelTime = useRef(0);

  useEffect(() => {
    function keyDown(event) {
      if (event.altKey || event.metaKey || event.ctrlKey || event.target.tagName === "SELECT") return;
      if (event.key === "Escape") onSelect(null);
      if (event.key === "ArrowRight") onSelect(home ? 0 : Math.min(last, selected + 1));
      if (event.key === "ArrowLeft" && !home) onSelect(selected === 0 ? null : selected - 1);
    }
    function wheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaY) < 12 || event.target.tagName === "SELECT") return;
      if (performance.now() - wheelTime.current < 650) return;
      wheelTime.current = performance.now();
      if (event.deltaY > 0) onSelect(home ? 0 : Math.min(last, selected + 1));
      else if (!home) onSelect(selected === 0 ? null : selected - 1);
    }
    window.addEventListener("keydown", keyDown);
    window.addEventListener("wheel", wheel);
    return () => {
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("wheel", wheel);
    };
  }, [selected, home, last, onSelect]);

  return <>
    <nav className="topbar" aria-label="Navegação principal">
      <button className="brand" onClick={() => onSelect(null)} aria-label="Banda do Pejão — Início">
        <span>MP</span> <strong>Banda do Pejão</strong>
      </button>
      <button aria-current={home ? "page" : undefined} onClick={() => onSelect(null)}>Início</button>
      <button aria-current={!home ? "page" : undefined} onClick={() => onSelect(selected ?? 0)}>Músicos</button>
      <a href="https://www.bandadopejao.com/index.html" target="_blank" rel="noreferrer">Site atual <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#d0a367" aria-hidden="true"><path d="M1 11 11 1M2 1h9v9" /></svg></a>
    </nav>
    {home ? (
      <section className="opening-copy" aria-label="Apresentação">
        <p className="opening-kicker">Uma história que continua a tocar</p>
        <h1>Banda Filarmónica<br /><em>dos Mineiros do Pejão</em></h1>
        <p className="opening-caption">Música, comunidade e tradição.</p>
        <button className="scroll-cue" onClick={() => onSelect(0)}>Explorar os músicos <Arrow /></button>
      </section>
    ) : (
      <section className="tour" aria-label="Músicos por instrumento">
        <button aria-label="Quadro anterior" disabled={selected === 0} onClick={() => onSelect(selected - 1)}><Arrow back /></button>
        <div className="tour-label" aria-live="polite">
          <small>{gallery[selected].family} · {number(selected + 1)} / {number(gallery.length)}</small>
          <div>{gallery[selected].name} <span aria-hidden="true">⌄</span></div>
          <select aria-label="Escolher instrumento" value={selected} onChange={event => { onSelect(Number(event.target.value)); event.target.blur(); }}>
            {gallery.map(({name}, index) => <option key={name} value={index}>{name}</option>)}
          </select>
        </div>
        <button aria-label="Quadro seguinte" disabled={selected === last} onClick={() => onSelect(selected + 1)}><Arrow /></button>
      </section>
    )}
  </>;
}
