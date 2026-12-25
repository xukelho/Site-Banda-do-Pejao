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
      <a className="nav-external" aria-label="Site atual" href="https://www.bandadopejao.com/index.html" target="_blank" rel="noreferrer">Site atual <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#d0a367" aria-hidden="true"><path d="M1 11 11 1M2 1h9v9" /></svg></a>
    </nav>
  );
}

export function Arrow({ back = false }) {
  return <svg width="26" height="20" viewBox="0 0 26 20" fill="none" stroke="currentColor" aria-hidden="true">
    <path transform={back ? "rotate(180 13 10)" : undefined} d="M1 10h23m-8-8 8 8-8 8" />
  </svg>;
}

export function Dialog({ children, onClose }) {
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
