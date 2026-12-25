import test from "node:test";
import assert from "node:assert/strict";
import { monthWithEvents } from "../src/calendario/month.js";

const events = [
  { date: "2026-04-25" }, { date: "2026-06-07" }, { date: "2026-06-07" },
  { date: "2026-08-23" }, { date: "2027-01-03" },
];

test("o atalho sugere um mês com marcações, mesmo entre temporadas", () => {
  assert.equal(monthWithEvents(events, "2026-06"), "2026-06");
  assert.equal(monthWithEvents(events, "2026-05"), "2026-06");
  assert.equal(monthWithEvents(events, "2026-12"), "2027-01");
  assert.equal(monthWithEvents(events.slice(0, -1), "2026-12"), "2026-08");
  assert.equal(monthWithEvents([], "2026-12"), "2026-12");
});
