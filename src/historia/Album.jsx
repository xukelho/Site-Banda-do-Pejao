import { chapters } from "./chapters.js";
import { Arrow, SiteLink } from "../Common.jsx";

const paper = chapters.findIndex(c => c.id === "1962-o-pejao");

export default function Album({ chapter, index, direction, cover, setCover, setPicture, go }) {
  if (cover) return (
    <button className="album-cover leather" onClick={() => setCover(false)}>
      <span className="emboss">MP</span>
      <strong>Álbum de<br />memórias</strong>
      <small>Banda de Música<br />dos Mineiros do Pejão</small>
      <span>Abrir álbum <Arrow /></span>
    </button>
  );
  return (
    <section className="album-desk" aria-label="Álbum de memórias">
      <div className="album-tools">
        <button onClick={() => setCover(true)}>Ver capa</button>
        <strong>Álbum de memórias</strong>
        {paper >= 0 && <button className="paper-tab" onClick={() => { go(paper); setPicture(chapters[paper]); }}>
          O Pejão · 1962
        </button>}
      </div>
      <div className="leather book">
        <div className="spread" key={chapter.id} data-turn={direction}>
          <div className="leaf keepsake">
            <button aria-label={"Ampliar · " + chapter.legenda} onClick={() => setPicture(chapter)}>
              <span className="mounted">
                <img src={chapter.image} alt={chapter.credito} />
                <span className="mount-top" /><span className="mount-bottom" />
                <span className="magnify" aria-hidden="true">+</span>
              </span>
            </button>
            <div className="handwriting">{chapter.legenda}</div>
            <small>{chapter.credito}</small>
          </div>
          <article className="leaf story-page" aria-live="polite">
            <header><span>{chapter.year}</span><small>{chapter.local}</small></header>
            <h1>{chapter.titulo}</h1>
            {chapter.texto.map(p => <p key={p}>{p}</p>)}
            <footer>
              {index === chapters.length - 1
                ? <SiteLink to="musicians">Conhecer os músicos</SiteLink>
                : <button onClick={() => go(index + 1)}>Virar a página <Arrow /></button>}
              <span>{String(index + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</span>
            </footer>
          </article>
        </div>
      </div>
    </section>
  );
}
