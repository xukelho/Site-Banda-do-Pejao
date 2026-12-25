import { sections } from "./arquivo/sections.js";
import { createContext, useContext, useEffect, useRef } from "react";
import crest from "./brasao.png";
import { routeUrl } from "./navigation.js";

export const Routing = createContext(null);

export function SiteLink({ to, ...props }) {
  const { section, chapter, navigate } = useContext(Routing);
  // The menu always enters the railway at its first frame. Browser history
  // and shared chapter links still restore an exact stop.
  const anchor = to === "carris" && section !== "album" ? "" : chapter;
  function follow(e) {
    if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    navigate(to, anchor);
  }
  return <a href={routeUrl(import.meta.env.BASE_URL, to, anchor)}
    aria-current={section === to ? "page" : undefined} onClick={follow} {...props} />;
}

function ExploreMenu() {
  const { section } = useContext(Routing);
  const menu = useRef(null);
  useEffect(() => {
    const node = menu.current;
    node.open = false;
    function close(e) {
      if (!node.contains(e.target)) node.open = false;
    }
    function keys(e) {
      if (!node.open) return;
      if (e.key === "Escape") {
        node.open = false;
        node.querySelector("summary").focus();
        e.stopPropagation();
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") e.stopPropagation();
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    window.addEventListener("keydown", keys, true);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      window.removeEventListener("keydown", keys, true);
    };
  }, [section]);
  return (
    <details ref={menu} className="explore" onWheel={e => e.stopPropagation()}>
      <summary className={sections[section] ? "current" : ""}>
        <span>Explorar</span><svg width="16" height="14" viewBox="0 0 16 14" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M0 2h16M0 7h16M0 12h16"/>
        </svg>
      </summary>
      <div className="explore-list" onClick={e => { if (e.target.closest("a")) menu.current.open = false; }}>
        {Object.entries(sections).map(([id, item]) => (
          <SiteLink key={id} to={id}>{item.title}</SiteLink>
        ))}
        <a className="nav-external" href="https://www.bandadopejao.com/index.html" target="_blank" rel="noreferrer">Site atual <ExternalIcon/></a>
      </div>
    </details>
  );
}

export function Topbar() {
  return (
    <nav className="topbar" aria-label="Navegação principal">
      <SiteLink className="brand" to="home" aria-current={undefined} aria-label="Banda do Pejão — Início">
        <img src={crest} alt="" /> <strong>Banda do Pejão</strong>
      </SiteLink>
      <SiteLink to="home">Início</SiteLink>
      <SiteLink to="musicians">Músicos</SiteLink>
      <SiteLink to="agenda">Agenda</SiteLink>
      <SiteLink to="carris">História</SiteLink>
      <SiteLink className="direct-contact" to="contactos">Contactos</SiteLink>
      <ExploreMenu />
    </nav>
  );
}

export function Arrow({ back = false }) {
  return <svg width="26" height="20" viewBox="0 0 26 20" fill="none" stroke="currentColor" aria-hidden="true">
    <path transform={back ? "rotate(180 13 10)" : undefined} d="M1 10h23m-8-8 8 8-8 8" />
  </svg>;
}

export function ExternalIcon() {
  return <svg width="1em" height="1em" viewBox="0 0 16 16" stroke="currentColor"
    fill="none" strokeWidth="1.4" aria-hidden="true" style={{verticalAlign:"middle"}}>
    <path d="M3 13 13 3M4 3h9v9"/>
  </svg>;
}

export function Dialog({ children, onClose, onKeyDown }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} onKeyDown={onKeyDown} aria-labelledby="dialog-title" onCancel={onClose}
      onClick={event => { if (event.target === ref.current) onClose(); }}>
      <div className="dialog-content">
        <button className="close" aria-label="Fechar" onClick={onClose}>×</button>
        {children}
      </div>
    </dialog>
  );
}
