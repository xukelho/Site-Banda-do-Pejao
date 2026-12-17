import { useEffect, useRef } from "react";

const base = import.meta.env.BASE_URL;

export function Topbar({ selected, onSelect, disabled }) {
  const agenda = !onSelect;
  const brand = <><span>MP</span> <strong>Banda do Pejão</strong></>;
  return (
    <nav className="topbar" aria-label="Navegação principal">
      {agenda ? <>
        <a className="brand" href={base} aria-label="Banda do Pejão — Início">{brand}</a>
        <a href={base}>Início</a>
        <a href={base + "musicos/"}>Músicos</a>
      </> : <>
        <button className="brand" onClick={() => onSelect(null)} aria-label="Banda do Pejão — Início">{brand}</button>
        <button aria-current={selected === null ? "page" : undefined} onClick={() => onSelect(null)}>Início</button>
        <button disabled={disabled} aria-current={selected !== null ? "page" : undefined} onClick={() => onSelect(selected ?? 0)}>Músicos</button>
      </>}
      <a href={base + "calendario/"} aria-current={agenda ? "page" : undefined}>Agenda</a>
      <a href="https://www.bandadopejao.com/index.html" target="_blank" rel="noreferrer">Site atual <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#d0a367" aria-hidden="true"><path d="M1 11 11 1M2 1h9v9" /></svg></a>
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
