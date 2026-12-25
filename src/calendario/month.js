// The manifest is sorted by local event date, then time.
export function monthWithEvents(events, from) {
  const match = events.find(event => event.date >= from) ?? events.at(-1);
  return match?.date.slice(0, 7) ?? from;
}
