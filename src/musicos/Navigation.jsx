import { useEffect, useRef, useState } from "react";
import { findMusicians } from "./gallery.js";

const number = value => String(value).padStart(2, "0");

function Arrow({ back = false }) {
  return <svg width="26" height="20" viewBox="0 0 26 20" fill="none" stroke="currentColor" aria-hidden="true">
    <path transform={back ? "rotate(180 13 10)" : undefined} d="M1 10h23m-8-8 8 8-8 8" />
  </svg>;
}

function Dialog({ children, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="dialog-title" onCancel={onClose}
      onClick={event => { if (event.target === ref.current) onClose(); }}>
      <div className="dialog-content">
        <button className="close" aria-label="Fechar" onClick={onClose}>×</button>
        {children}
      </div>
    </dialog>
  );
}

function Profile({ members, member, onOpen, onClose }) {
  const [failed, setFailed] = useState(false);
  return (
    <Dialog onClose={onClose}>
      <article className="profile" aria-live="polite">
        {member.photo && !failed
          ? <img src={member.photo} alt={member.name} onError={() => setFailed(true)} />
          : <div className="monogram" aria-hidden="true">{member.initials}</div>}
        <small>{member.instrument}</small>
        <h2 id="dialog-title">{member.name}</h2>
        <p>{member.bio || `Integra o naipe de ${member.instrument.toLowerCase()} da Banda Filarmónica dos Mineiros do Pejão.`}</p>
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

export function Navigation({ gallery, error, selected, onSelect, profile, onOpen, onClose, active, onFocus }) {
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
    <nav className="topbar" aria-label="Navegação principal">
      <button className="brand" onClick={() => onSelect(null)} aria-label="Banda do Pejão — Início">
        <span>MP</span> <strong>Banda do Pejão</strong>
      </button>
      <button aria-current={home ? "page" : undefined} onClick={() => onSelect(null)}>Início</button>
      <button disabled={!walls.length} aria-current={!home ? "page" : undefined} onClick={() => onSelect(selected ?? 0)}>Músicos</button>
      <a href="https://www.bandadopejao.com/index.html" target="_blank" rel="noreferrer">Site atual <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#d0a367" aria-hidden="true"><path d="M1 11 11 1M2 1h9v9" /></svg></a>
    </nav>
    {home ? (
      <section className="opening-copy" aria-label="Apresentação">
        <p className="opening-kicker">Uma história que continua a tocar</p>
        <h1>Banda Filarmónica<br /><em>dos Mineiros do Pejão</em></h1>
        <p className="opening-caption">Música, comunidade e tradição.</p>
        {error ? (
          <button className="scroll-cue" onClick={() => location.reload()}>Voltar a carregar os músicos</button>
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
