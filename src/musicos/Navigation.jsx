import { Arrow, Dialog } from "../Common.jsx";
import { useEffect, useRef, useState } from "react";
import { findMusicians } from "./gallery.js";
import { placeholderPortrait, sampleBio } from "./placeholders.js";

const number = value => String(value).padStart(2, "0");

function Profile({ members, member, onOpen, onClose }) {
  const [failed, setFailed] = useState(false);
  const photo = !failed && member.photo;
  return (
    <Dialog onClose={onClose}>
      <article className="profile" aria-live="polite">
        <header>
          <img src={photo || placeholderPortrait(member)} alt={photo ? member.name : "Retrato ilustrativo"}
            onError={photo ? () => setFailed(true) : undefined} />
          <div>
            <small>{member.instrument}</small>
            <h2 id="dialog-title">{member.name}</h2>
          </div>
        </header>
        <div className="profile-bio" role="region" aria-label="Apresentação" tabIndex={0}>
          <p>{member.bio || sampleBio}</p>
        </div>
        <div className="steps">
          <button aria-label="Músico anterior" disabled={!member.id} onClick={() => onOpen(members[member.id - 1])}><Arrow back /></button>
          <small>{number(member.id + 1)} / {members.length}</small>
          <button aria-label="Músico seguinte" disabled={member.id === members.length - 1} onClick={() => onOpen(members[member.id + 1])}><Arrow /></button>
        </div>
      </article>
    </Dialog>
  );
}

function Search({ members, onOpen, onClose }) {
  const [query, setQuery] = useState("");
  const results = findMusicians(members, query);
  return (
    <Dialog onClose={onClose}>
      <section className="lookup">
        <h2 id="dialog-title">Músicos</h2>
        <input type="search" autoFocus aria-label="Nome ou instrumento" placeholder="Nome ou instrumento"
          value={query} onChange={event => setQuery(event.target.value)} />
        <ul key={query}>
          {results.map(member => (
            <li key={member.id}>
              <button onClick={() => onOpen(member)}>
                {member.name}<small>{member.instrument}</small>
              </button>
            </li>
          ))}
        </ul>
        {!results.length && <p role="status">Nenhum músico encontrado.</p>}
      </section>
    </Dialog>
  );
}

export function Navigation({ gallery, error, retry, selected, onSelect, profile, onOpen, onClose, active, onFocus }) {
  const [search, setSearch] = useState(false);
  const { members, walls } = gallery;
  const wall = walls[selected];
  const home = selected === null;
  const last = walls.length - 1;
  const wheelTime = useRef(0);

  useEffect(() => {
    if (!walls.length || profile || search) return;
    function move(next) {
      if (next) onSelect(home ? 0 : Math.min(last, selected + 1));
      else if (!home) onSelect(selected === 0 ? null : selected - 1);
    }
    function keyDown(event) {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === "Escape") onSelect(null);
      if (event.key === "ArrowRight") move(true);
      if (event.key === "ArrowLeft") move(false);
    }
    function wheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaY) < 12) return;
      if (performance.now() - wheelTime.current < 650) return;
      wheelTime.current = performance.now();
      move(event.deltaY > 0);
    }
    window.addEventListener("keydown", keyDown);
    window.addEventListener("wheel", wheel);
    return () => {
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("wheel", wheel);
    };
  }, [selected, home, last, onSelect, profile, search, walls]);

  return <>
    {home ? (
      <section className="opening-copy" aria-label="Apresentação">
        <p className="opening-kicker">Uma história que continua a tocar</p>
        <h1>Banda Filarmónica<br /><em>dos Mineiros do Pejão</em></h1>
        <p className="opening-caption">Música, comunidade e tradição.</p>
        {error ? (
          <button className="scroll-cue" onClick={retry}>Voltar a carregar os músicos</button>
        ) : walls.length ? (
          <button className="scroll-cue" onClick={() => onSelect(0)}>Explorar os músicos <Arrow /></button>
        ) : <p className="opening-caption">Ainda não há músicos na galeria.</p>}
      </section>
    ) : (
      <section className="tour" aria-label="Galeria de músicos">
        <div className="keyboard-frames">
          {wall.members.map(member => (
            <button key={member.id} onFocus={() => onFocus(member)} onBlur={() => onFocus(null)}
              onClick={() => onOpen(member)}>{member.name} · {member.instrument}</button>
          ))}
        </div>
        <div className="steps">
          <button aria-label="Grelha anterior" disabled={selected === 0} onClick={() => onSelect(selected - 1)}><Arrow back /></button>
          <div className="tour-label" aria-live="polite">
            <small>Músicos · {number(selected + 1)} / {number(walls.length)}</small>
            <h1>{active?.wall === selected ? active.name : wall.title}</h1>
          </div>
          <button aria-label="Grelha seguinte" disabled={selected === last} onClick={() => onSelect(selected + 1)}><Arrow /></button>
        </div>
        <button className="search" onClick={() => setSearch(true)} aria-label="Pesquisar músicos">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <circle cx="8" cy="8" r="6" /><path d="m12 12 6 6" />
          </svg>
          Pesquisar
        </button>
      </section>
    )}
    {search && <Search members={members} onClose={() => setSearch(false)} onOpen={member => { setSearch(false); onOpen(member); }} />}
    {profile && <Profile members={members} key={profile.id} member={profile} onOpen={onOpen} onClose={onClose} />}
  </>;
}
