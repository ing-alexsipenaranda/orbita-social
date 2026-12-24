import { profileAt } from "../src/planning.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  planDates,
  offsetDay,
  auditPosts,
  calendarFile,
} from "../src/planning.js";
const p = {
  id: "a",
  title: "Prueba",
  brand: "Café",
  network: "Instagram",
  format: "Post",
  date: "2028-02-29",
  time: "17:00",
  state: "Borrador",
  caption: "Un ejemplo largo para el texto.",
  files: [{ type: "image/png" }],
};
const q = { ...p, id: "b" };
const prefs = { start: "2027-12-31", time: "12:15", gap: 1, workdays: true };
test("reserves dates outside the visible selection, across weekends and year boundaries", () => {
  const busy = {
    ...p,
    id: "c",
    state: "Programada",
    date: prefs.start,
    time: "12:45",
  };
  const plan = planDates([p, q, busy], ["b", "a"], prefs);
  assert.deepEqual(
    plan.map((x) => [x.id, x.date, x.time]),
    [
      ["b", "2028-01-03", "12:15"],
      ["a", "2028-01-04", "12:15"],
    ],
  );
  assert.equal(p.date, "2028-02-29");
  assert.equal(plan[0].files, q.files);
});
test("independent queues for each network and brand", () => {
  const list = [p, { ...q, network: "X" }, { ...p, id: "c", brand: "Lago" }];
  assert.ok(
    planDates(list, ["a", "b", "c"], prefs).every(
      (x) => x.date === prefs.start,
    ),
  );
});
test("prevents changing protected, missing or duplicate items", () => {
  for (const ids of [[], ["a", "a"], ["z"]])
    assert.throws(() => planDates([p], ids, prefs));
  for (const state of ["Programada", "Publicada", "Lista"])
    assert.throws(() => planDates([{ ...p, state }], ["a"], prefs));
  assert.throws(() => planDates([p], ["a"], prefs, () => true));
  assert.throws(() => planDates([p], ["a"], { ...prefs, gap: 0 }));
  assert.throws(() => planDates([p], ["a"], { ...prefs, time: "25:22" }));
});
test("civil days handle leap years and invalid dates", () => {
  assert.equal(offsetDay("2028-02-28", 1), "2028-02-29");
  assert.equal(offsetDay("2028-03-01", -1), "2028-02-29");
  assert.throws(() => offsetDay("2027-02-29", 1));
});
test("audit detects collisions, duplicate copy and unfinished media", () => {
  const flags = auditPosts(
    [
      p,
      { ...q, caption: q.caption.toUpperCase(), format: "Reel" },
      { ...p, id: "c", state: "Publicada" },
    ],
    "2028-02-29",
  );
  assert.deepEqual(flags.get("a"), ["Misma hora", "Texto repetido"]);
  assert.ok(flags.get("b").includes("Revisar vídeo"));
  assert.ok(!flags.has("c"));
  assert.deepEqual(
    auditPosts([{ ...p, files: [], date: "", caption: "" }], "2028-02-29").get(
      "a",
    ),
    ["Sin fecha", "Sin texto", "Sin archivo"],
  );
});
test("calendar uses floating time, exclusive all-day end, and never includes caption or file references", () => {
  const file = calendarFile([
    p,
    { ...q, time: "" },
    { ...p, date: "", id: "omitted" },
  ]);
  assert.match(file, /DTSTART:20280229T170000/);
  assert.match(file, /DTEND;VALUE=DATE:20280301/);
  assert.doesNotMatch(file, /omitted|ejemplo largo|image\/png/);
  assert.equal(file.match(/BEGIN:VEVENT/g).length, 2);
  assert.throws(() => calendarFile([]));
});
test("calendar escapes injected fields and wraps multibyte lines", () => {
  const file = calendarFile([
    { ...p, title: "A, B; C\r\nATTACH:bad" + "✨".repeat(100) },
  ]);
  assert.doesNotMatch(file, /\r\nATTACH:/);
  assert.match(file, /A\\, B\\; C\\nATTACH/);
  assert.ok(file.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
});
test("profile projection isolates brands and excludes stories and undated pieces", () => {
  const rows = [
    p,
    { ...q, state: "Publicada", time: "08:00" },
    { ...p, id: "story", format: "Historia" },
    { ...q, id: "nogrid", network: "X" },
    { ...p, id: "other", brand: "Lago" },
    { ...p, id: "nodate", date: "" },
    { ...p, id: "next", date: "2028-03-01" },
  ];
  assert.deepEqual(
    profileAt(rows, p.brand, p.date, true).map((x) => x.id),
    ["a", "b"],
  );
  assert.deepEqual(
    profileAt(rows, p.brand, p.date, false).map((x) => x.id),
    ["b"],
  );
});
