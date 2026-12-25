import { useEffect, useState } from "react";
import { Arrow, Dialog } from "../Common.jsx";
import { monthWithEvents } from "./month.js";
import instruments from "./instrumentos.webp";
import "./calendar.css";

const weekdays = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const fullDate = new Intl.DateTimeFormat("pt-PT", { dateStyle: "full", timeZone: "UTC" });
const monthName = new Intl.DateTimeFormat("pt-PT", { month: "long", timeZone: "UTC" });

function EventDetails({ events, onClose }) {
  return (
    <Dialog onClose={onClose}>
      <section className="event-details">
        <h2 id="dialog-title">{fullDate.format(new Date(events[0].date))}</h2>
        {events.map(({ title, date, time, description, map }, index) => (
          <article key={index}>
            <time dateTime={date + "T" + time}>{time}</time>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
            {map && <a href={map} target="_blank" rel="noreferrer">Ver no Google Maps ↗</a>}
          </article>
        ))}
      </section>
    </Dialog>
  );
}

function Circle() {
  return (
    <svg viewBox="0 0 56 44" aria-hidden="true" fill="none" stroke="#ae2e1d" strokeLinecap="round">
      <path strokeWidth="2.4" d="M43 5C25 0 3 12 4 25S24 44 43 35C61 25 54 1 31 5" />
      <path strokeWidth="1.1" d="M48 9C33 -2 5 9 2 24S30 46 48 31Q59 20 48 11" />
    </svg>
  );
}

export default function Calendar({ active, paper, fallback }) {
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Lisbon" });
  const [chosenMonth, setMonth] = useState(null);
  const [events, setEvents] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(import.meta.env.BASE_URL + "calendario/lista.json", { signal: controller.signal, cache: "no-store" })
      .then(response => {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(setEvents)
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => { if (!active) setSelected(null); }, [active]);

  useEffect(() => {
    if (!fallback) return;
    const page = paper.current;
    const menu = page.closest("main").querySelector(".topbar");
    const observer = new ResizeObserver(() => {
      const room = page.parentElement.clientHeight - menu.offsetHeight;
      const scale = Math.min(page.parentElement.clientWidth / page.offsetWidth, room / page.offsetHeight);
      page.style.setProperty("--fit", .92 * scale);
    });
    observer.observe(page.parentElement);
    return () => observer.disconnect();
  }, [paper, fallback]);

  const currentMonth = today.slice(0, 7);
  const month = chosenMonth ?? new Date(currentMonth + "-01");
  const year = month.getUTCFullYear();
  const index = month.getUTCMonth();
  const offset = (month.getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
  const prefix = month.toISOString().slice(0, 8);
  const byDate = new Map();
  for (const event of events ?? []) {
    if (!event.date.startsWith(prefix)) continue;
    if (!byDate.has(event.date)) byDate.set(event.date, []);
    byDate.get(event.date).push(event);
  }

  const suggested = new Date(monthWithEvents(events ?? [], prefix.slice(0, 7)) + "-01");

  return (
    <>
      <section ref={paper} className="calendar" aria-label="Agenda da banda" inert={active ? undefined : ""}>
        <img src={instruments} alt="Trompa, trompete e caixa sobre uma partitura" />
        <div className="calendar-page">
          <header>
            <button aria-label="Mês anterior" onClick={() => setMonth(new Date(Date.UTC(year, index - 1)))}><Arrow back /></button>
            <h1 aria-live="polite">{monthName.format(month)} <span>{year}</span></h1>
            <button aria-label="Mês seguinte" onClick={() => setMonth(new Date(Date.UTC(year, index + 1)))}><Arrow /></button>
          </header>
          <div className="weekdays">{weekdays.map(name => <span key={name}>{name}</span>)}</div>
          <div className="month-days">
            {Array.from({ length }, (_, i) => {
              const day = i + 1;
              const date = prefix + String(day).padStart(2, "0");
              const items = byDate.get(date);
              return (
                <div key={date} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                  className={(i + offset) % 7 === 6 ? "sunday" : undefined} aria-current={date === today ? "date" : undefined}>
                  {items ? (
                    <button aria-haspopup="dialog" aria-label={fullDate.format(new Date(date)) + " — " + items.map(item => item.title).join(", ")}
                      onClick={() => setSelected(items)}>
                      {day}<Circle />
                    </button>
                  ) : <time dateTime={date}>{day}</time>}
                </div>
              );
            })}
          </div>
          <footer role="status">
            {error ? <button onClick={() => { setError(false); setAttempt(attempt + 1); }}>Erro ao carregar a agenda. Tentar de novo</button>
              : !events ? "A carregar a agenda…"
              : byDate.size ? <><Circle /> {prefix.slice(0, 7) < currentMonth ? "Arquivo · Selecione um dia assinalado" : "Selecione um dia assinalado para ver a agenda"}</>
              : events.length ? <>Sem eventos neste mês
                <button className="jump-month" onClick={() => setMonth(suggested)}>
                  Ver {monthName.format(suggested)} de {suggested.getUTCFullYear()}
                </button>
              </>
              : "Sem eventos agendados neste mês"}
          </footer>
        </div>
      </section>
      {selected && <EventDetails events={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
