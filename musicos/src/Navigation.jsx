import { useEffect, useRef, useState } from "react";
import { findMusicians, gallery } from "./gallery.js";

const number = value => String(value).padStart(2, "0");

function Arrow({ back = false }) {
  return <svg width="26" height="20" viewBox="0 0 26 20" fill="none" stroke="currentColor" aria-hidden="true">
    <path transform={back ? "rotate(180 13 10)" : undefined} d="M1 10h23m-8-8 8 8-8 8" />
  </svg>;
}

export function Navigation({ selected, onSelect }) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(null);
  const match = useRef(null);
  const entry = gallery[selected];
  const results = query.trim() ? findMusicians(query) : null;
  const count = results ? results.length : entry?.musicians.length;
  const unit = results ? "resultado" : "músico";
  const home = selected === null;
  const last = gallery.length - 1;
  const wheelTime = useRef(0);

  useEffect(() => {
    setQuery("");
  }, [selected]);

  useEffect(() => {
    match.current?.scrollIntoView({ block: "nearest" });
  }, [selected, highlight]);

  useEffect(() => {
    function keyDown(event) {
      if (event.target.tagName === "INPUT") {
        if (event.key === "Escape") {
          setQuery("");
          event.target.blur();
        }
        return;
      }
      if (event.altKey || event.metaKey || event.ctrlKey || event.target.tagName === "SELECT") return;
      if (event.key === "Escape") onSelect(null);
      if (event.key === "ArrowRight") onSelect(home ? 0 : Math.min(last, selected + 1));
      if (event.key === "ArrowLeft" && !home) onSelect(selected === 0 ? null : selected - 1);
    }
    function wheel(event) {
      if (event.target.closest(".tour")) return;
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
        <div className="tour-controls">
          <button aria-label="Quadro anterior" disabled={selected === 0} onClick={() => onSelect(selected - 1)}><Arrow back /></button>
          <div className="tour-label" aria-live="polite">
            <small>{entry.family} · {number(selected + 1)} / {number(gallery.length)}</small>
            <h1>{entry.name} <span aria-hidden="true">⌄</span></h1>
            <select aria-label="Escolher instrumento" value={selected} onChange={event => { onSelect(Number(event.target.value)); event.target.blur(); }}>
              {gallery.map(({name}, index) => <option key={name} value={index}>{name}</option>)}
            </select>
          </div>
          <button aria-label="Quadro seguinte" disabled={selected === last} onClick={() => onSelect(selected + 1)}><Arrow /></button>
        </div>
        <label className="member-search">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <circle cx="8" cy="8" r="6" /><path d="m12 12 6 6" />
          </svg>
          <input type="search" aria-label="Pesquisar em toda a banda" placeholder="Pesquisar em toda a banda"
            value={query} onChange={event => { setQuery(event.target.value); setHighlight(null); }} />
        </label>
        <p className="member-count" role="status">
          {count === 0 ? "Nenhum músico encontrado" : count + " " + unit + (count === 1 ? "" : "s")}
        </p>
        <ul className="members" key={results ? "search" : entry.name} tabIndex={0} aria-label={results ? "Resultados da pesquisa" : entry.name}>
          {results ? results.map(({name, index}) => (
            <li key={name}>
              <button onClick={() => {
                setQuery("");
                setHighlight(name);
                onSelect(index);
              }}>
                {name}<small>{gallery[index].name}</small>
              </button>
            </li>
          )) : entry.musicians.map(name => (
            <li key={name} ref={name === highlight ? match : null} className={name === highlight ? "found" : ""}>{name}</li>
          ))}
        </ul>
      </section>
    )}
  </>;
}
