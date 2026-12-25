import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { Arrow, Dialog, ExternalIcon, SiteLink } from "../Common.jsx";
import cover from "../../historia/1962-o-pejao/imagem.jpg";
import { sections } from "./sections";
import { boards, founders, mines, papers } from "./collection";
import { turnSheet } from "./pageTurn.js";
import "./exhibit.css";

const email = "bandadopejao@hotmail.com";
const youtube = "https://www.youtube.com/user/BandaMineirosPejao";
const official = "https://www.bandadopejao.com/";
const ask = (subject,body) => "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);

function External({href, children, ...props}) {
  return <a href={href} target="_blank" rel="noreferrer" {...props}>{children} <ExternalIcon/></a>;
}

function Links({ ids }) {
  return <div className="archive-tabs">{ids.map(id=><SiteLink key={id} to={id}>{sections[id].title}</SiteLink>)}</div>;
}

function Tabs({titles, index, select}) {
  return <div className="archive-tabs">{titles.map((title,i)=>
    <button key={i} aria-pressed={i===index} onClick={()=>select(i)}>{title}</button>
  )}</div>;
}

function Pager({index, count, select, unit}) {
  const change = delta => select((index+delta+count)%count);
  return <div className="folio-controls">
    <button aria-label="Anterior" onClick={()=>change(-1)}><Arrow back/></button>
    <span aria-live="polite">{unit} {index+1} / {count}</span>
    <button aria-label="Seguinte" onClick={()=>change(1)}><Arrow/></button>
  </div>;
}

function Reader({items, index, select, close}) {
  const item = items[index];
  const [zoom,setZoom] = useState(false);
  function show(next) { setZoom(false); select(next); }
  return <Dialog onClose={close} onKeyDown={event=>{
    if (items.length < 2 || zoom) return;
    if (event.key === "ArrowRight") show((index+1)%items.length);
    if (event.key === "ArrowLeft") show((index+items.length-1)%items.length);
  }}>
    <div className="archive-reader">
      <h2 id="dialog-title">{item.title}</h2>
      <div className="reader-scroll" key={item.src}>
        <button aria-label={zoom?"Reduzir":"Ampliar"} aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>
          <img alt={item.title} src={item.src}/>
        </button>
      </div>
      {items.length>1 && <Pager index={index} count={items.length} select={show} unit="Imagem"/>}
      <External href={item.src}>Abrir original</External>
    </div>
  </Dialog>;
}

function Contacts() {
  const phones = ["220 806 055","933 192 842","964 209 449"];
  return <>
    <p className="intro">Associação Cultural do Couto Mineiro do Pejão</p>
    <address>
      <div><small>Sede</small>Rua da Linha, 4550-509 Pedorido<br/>Castelo de Paiva, Portugal<br/>
        <External href="https://www.google.com/maps/search/?api=1&query=Rua+da+Linha%2C+4550-509+Pedorido%2C+Castelo+de+Paiva%2C+Portugal">Ver no Google Maps</External>
      </div>
      <div><small>Telefone e telemóveis</small>
        <div className="phones">{phones.map(phone=><a key={phone} href={"tel:+351"+phone.replaceAll(" ","")}>{phone}</a>)}</div>
      </div>
      <div><small>Email</small><a href={"mailto:"+email}>{email}</a></div>
    </address>
    <div className="archive-actions">
      <a className="archive-action" href={ask("Pedido de atuação","Bom dia,\n\nGostaria de saber a disponibilidade da banda para uma atuação.\n\nData e hora: \nLocal: \nTipo de evento: \nContacto: ")}>Pedir atuação <Arrow/></a>
      <External href="https://www.facebook.com/237046439688959">Facebook</External>
      <External href={youtube}>YouTube</External>
    </div>
    <details><summary>Dados da associação</summary>
      <p>Declaração de utilidade pública n.º 39/2001.</p>
      <small>IBAN publicado pela associação</small>
      <p>PT50 0033 0000 0014 2331 9810 5</p>
      <p>Confirme os dados com a associação antes de transferir.</p>
    </details>
  </>;
}

function Association() {
  const [index,select] = useState(0);
  return <>
    <Tabs titles={["Apresentação","Fundadores","Órgãos sociais"]} index={index} select={select}/>
    {index===0 && <>
      <h2>Associação Cultural do Couto Mineiro do Pejão</h2>
      <p>Quando as minas fecharam, a banda precisava de uma nova casa. A 12 de junho de 1995, sete fundadores constituíram a associação que deu continuidade à vida musical do couto.</p>
      <p>Em 2001, o trabalho no ensino da música e na organização de concertos e festividades valeu à associação o estatuto de pessoa coletiva de utilidade pública.</p>
      <p className="reference">Diário da República, II série, n.º 27, de 1 de fevereiro de 2001 · Declaração n.º 39/2001</p>
    </>}
    {index===1 && <><h2>Escritura de 12 de junho de 1995</h2>
      <ul>{founders.map(name=><li key={name}>{name}</li>)}</ul></>}
    {index===2 && <><h2>Arquivo do biénio 2019/2020</h2>
      <p>Esta composição refere-se ao mandato de 2019/2020. Para conhecer os titulares atuais, <SiteLink to="contactos">contacte a associação</SiteLink>.</p>
      {Object.entries(boards).map(([name,roles])=><details key={name}>
        <summary>{name}</summary>
        <dl>{roles.map(([role,person])=><div key={role}><dt>{role}</dt><dd>{person}</dd></div>)}</dl>
      </details>)}</>}
    <div className="archive-actions"><SiteLink className="archive-action" to="documentos">Documentos <Arrow/></SiteLink>
      <SiteLink to="contactos">Contactos</SiteLink></div>
  </>;
}

function Catalog({ section, component: Content }) {
  const [data,setData] = useState(null);
  const [failed,setFailed] = useState(false);
  const [attempt,retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch(import.meta.env.BASE_URL + section + "/lista.json", { signal:controller.signal })
      .then(response => {
        if (!response.ok) throw Error(response.statusText);
        return response.json();
      })
      .then(setData)
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [section,attempt]);

  if (failed) return <><p role="alert">Não foi possível carregar o arquivo.</p>
    <button className="archive-action" onClick={()=>{setFailed(false); retry(attempt+1);}}>Tentar novamente</button></>;
  if (!data) return <p role="status">A carregar o arquivo…</p>;
  return <Content data={data}/>;
}

function DocumentLink({ doc }) {
  return <External href={doc.href}>
    <div><small>PDF{doc.detail && " · " + doc.detail}</small>{doc.body ? "Abrir documento" : doc.title}</div>
  </External>;
}

function Documents({ data }) {
  const sections = [...new Set(data.map(doc => doc.section))].sort((a,b)=>Number(!!a)-Number(!!b));
  return <>
    <p>Publicações da banda e registos das assembleias gerais da associação.</p>
    {!data.length && <p>De momento não há documentos disponíveis.</p>}
    {sections.map(section => <div key={section} className="document-list">
      {section && <h2>{section}</h2>}
      {data.filter(doc => doc.section===section).map((doc,i) => doc.body ?
        <details key={i}><summary>{doc.title}</summary>
          <p>{doc.body}</p>
          {doc.href && <DocumentLink doc={doc}/>}
        </details> : <DocumentLink key={i} doc={doc}/>)}
    </div>)}
    <div className="archive-actions"><External href={official+"index.html"}>Consultar originais</External>
      <SiteLink to="associacao">Associação</SiteLink></div>
  </>;
}

const training = {
  escola: {
    lead:"Formação musical, instrumento e prática de conjunto.",
    text:"Na escola da banda, os alunos aprendem a ler música, a tocar um instrumento e a ouvir os colegas. A Banda Juvenil e o Coro dão continuidade a esse trabalho em conjunto.",
    note:"A banda estabeleceu protocolos com a Academia de Música de Castelo de Paiva e o Conservatório de Música de Fornos para apoiar os alunos que pretendem oficializar os estudos.",
    action:"Pedir informações sobre inscrições",
  },
  juvenil: {
    lead:"Dos primeiros ensaios ao palco.",
    text:"Em 2014, a Banda Juvenil passou a trabalhar regularmente sob a direção de Nuno Pereira, com o apoio dos chefes de naipe e dos professores da Escola de Música.",
    note:"O Concerto de Primavera na Capela da Póvoa, em 2017, e o Concerto de Natal de 2018 são dois momentos deste percurso.",
    action:"Contactar a Banda Juvenil",
  },
  coro: {
    lead:"As vozes da comunidade mineira.",
    text:"O Centro Artístico do Pejão coordenava o Coro, o Orfeão, as escolas de música e a banda. Mais tarde, o canto em conjunto passou também a fazer parte da formação oferecida pela Escola de Música.",
    note:"O Coro e a Banda Juvenil partilharam o Concerto de Reis em Pedorido, em 2017. Em 2019, o programa de Natal reuniu os dois agrupamentos e o Ensemble de Metais.",
    action:"Contactar o Coro",
  },
};

function School({section}) {
  const item=training[section];
  const title=sections[section].title;
  return <>
    <Links ids={Object.keys(training)}/>
    <h2>{item.lead}</h2><p>{item.text}</p><p>{item.note}</p>
    <div className="archive-actions">
      <a className="archive-action" href={ask(title+" · Inscrições","Bom dia,\n\nGostaria de receber informações sobre inscrições, requisitos e horários.\n\nNome: \nContacto: ")}>{item.action} <Arrow/></a>
      <SiteLink to="contactos">Contactos</SiteLink>
    </div>
  </>;
}

function Mines() {
  const [index,select]=useState(0);
  const [,title,...text]=mines[index];
  return <>
    <Tabs titles={mines.map(entry=>entry[0])} index={index} select={select}/>
    <div aria-live="polite"><h2>{title}</h2>{text.map(p=><p key={p}>{p}</p>)}</div>
    <Pager index={index} count={mines.length} select={select} unit="Capítulo"/>
    <p className="reference">A partir da pesquisa de Renata Santos sobre a área mineira de Germunde, publicada no <External href={official+"minas.html"}>arquivo da banda</External>.</p>
    <SiteLink to="jornal">Conhecer o jornal O Pejão →</SiteLink>
  </>;
}

const frontPage = [{title:"O Pejão · N.º 163, agosto de 1962",src:cover}];
const nextPaper = (index, step) => (index + step + papers.length) % papers.length;

// Finish the current turn before acting on extra clicks. Opposite clicks
// cancel each other in the queue, as do complete laps of the three readings.
function paginate({ index, step, queued }, action) {
  if (action === "land") {
    const next = Math.sign(queued);
    return { index:nextPaper(index,step), step:next, queued:queued-next };
  }
  if (!step) return { index, step:action, queued:0 };
  return { index, step, queued:(queued+action) % papers.length };
}

function Newspaper() {
  const [{index,step,queued},dispatch] = useReducer(paginate, { index:0, step:0, queued:0 });
  const [open,setOpen]=useState(false);
  const leaf = useRef(null);
  const fold = useRef(null);
  const next = nextPaper(index,step);
  // Going back lays the previous sheet over the one we're reading.
  const turning = step < 0 ? next : index;

  useLayoutEffect(() => {
    if (!step) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !leaf.current.animate) {
      dispatch("land");
      return;
    }
    const [page, curl] = turnSheet(leaf.current, fold.current, step < 0);
    page.onfinish = () => dispatch("land");
    return () => {
      page.onfinish = null;
      page.cancel();
      curl.cancel();
    };
  },[index,step]);

  return <>
    <div className="press-stack" aria-live="polite" aria-atomic="true">
      {papers.map(([issue,title,pull,...text],i) => (
        <div key={issue} className="press-page" ref={i===turning ? leaf : null}
          aria-hidden={i!==index} data-turning={step && i===turning ? "" : undefined}
          style={{visibility:i===index || i===next ? "visible" : "hidden"}}>
          <small>{issue}</small><h2>{title}</h2>
          <blockquote>{pull}</blockquote>
          {text.map(p=><p key={p}>{p}</p>)}
        </div>
      ))}
      {step!==0 && <div className="press-fold" aria-hidden="true" ref={fold}/>}
    </div>
    <Pager index={nextPaper(next,queued)} count={papers.length} unit="Leitura"
      select={i=>dispatch(i===nextPaper(next,queued+1) ? 1 : -1)}/>
    <div className="archive-actions">
      <button className="archive-action" onClick={()=>setOpen(true)}>Ampliar capa de 1962</button>
      <External href={official+"pejao.html"}>Fonte original</External>
    </div>
    {open && <Reader items={frontPage} index={0} select={()=>{}} close={()=>setOpen(false)}/>}
  </>;
}

function Media({ data:{albums,posters,videos} }) {
  const [album,setAlbum] = useState(0);
  const [tab,setTab] = useState(0);
  const grouped = albums.length > 2;
  const collections = grouped ? [{title:"Fotografias", items:albums[album].items}] : [...albums];
  if (posters.length) collections.push({title:"Cartazes",items:posters});
  if (videos.length) collections.push({title:"Vídeos",items:videos});
  if (!collections.length) return <p>De momento não há fotografias, cartazes ou vídeos disponíveis.</p>;
  return <>
    {collections.length>1 && <Tabs titles={collections.map(c=>c.title)} index={tab} select={setTab}/>}
    {grouped && tab===0 && <label className="album-picker">Álbum
      <select value={album} onChange={event=>setAlbum(Number(event.target.value))}>
        {albums.map((entry,i)=><option key={i} value={i}>{entry.title}</option>)}
      </select>
    </label>}
    <MediaViewer key={tab+"-"+album} items={collections[tab].items}/>
  </>;
}

function MediaViewer({items}) {
  const [index,select]=useState(0);
  const [open,setOpen]=useState(false);
  const [playing,setPlaying]=useState(false);
  const item=items[index];
  function change(i) {setPlaying(false); select(i);}
  return <>
    {item.src ? <button className="film-frame" aria-label="Ampliar imagem" onClick={()=>setOpen(true)}>
      <img key={item.src} src={item.src} alt={item.title}/>
      <span aria-hidden="true">+</span>
    </button> : playing ? <iframe className="film-frame" title={item.title} allow="autoplay; fullscreen"
      src={"https://www.youtube-nocookie.com/embed/"+item.id+"?autoplay=1"}/> :
      <button className="film-frame play" onClick={()=>setPlaying(true)}><span aria-hidden="true"><svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M3 1 17 9 3 17Z"/></svg></span>Reproduzir vídeo</button>}
    <p className="caption" aria-live="polite">{item.title}</p>
    {items.length>1 && <Pager index={index} count={items.length} select={change} unit={item.src?"Imagem":"Vídeo"}/>}
    {item.src && items.length>1 && <label className="film-scrub">Ir para a imagem
      <input type="range" min="1" max={items.length} value={index+1} onChange={e=>change(Number(e.target.value)-1)}/>
    </label>}
    {!item.src && <External href={"https://www.youtube.com/watch?v="+item.id}>Ver no YouTube</External>}
    {open && <Reader items={items} index={index} select={select} close={()=>setOpen(false)}/>}
  </>;
}

const content = {contactos:Contacts, documentos:Documents, associacao:Association, escola:School,
  juvenil:School, coro:School, multimedia:Media, jornal:Newspaper, minas:Mines};
const captions = {telephone:"Pedorido · Castelo de Paiva",cabinet:"Arquivo da associação",stand:"Ensino e agrupamentos",
  cart:"Couto Mineiro do Pejão",press:"Jornal das minas",projector:"Fotografias e filmes"};

export default function Exhibit({section,navigate}) {
  const area=useRef(null);
  const item=sections[section];
  const Content=content[section];
  useEffect(()=>{
    area.current.scrollTop=0;
    function keys(e) {
      if(e.key==="Escape" && !document.querySelector("dialog[open]")) navigate("home");
    }
    window.addEventListener("keydown",keys);
    return ()=>window.removeEventListener("keydown",keys);
  },[section,navigate]);
  return <div ref={area} className="exhibition">
    <div className="exhibit-view" aria-hidden="true"/>
    <article className="exhibit-copy" key={section}>
      <small>{captions[item.display]}</small>
      <h1>{item.title}</h1>
      {section==="multimedia" || section==="documentos"
        ? <Catalog section={section} component={Content}/>
        : <Content section={section}/>}
    </article>
  </div>;
}
