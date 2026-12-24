import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validDate,
  selectPosts,
  validate,
  csv,
  folderGroups,
  allowed,
} from "../src/model.js";
const item = {
  title: "Diseño",
  brand: "Casa",
  caption: "Árbol",
  date: "2027-01-31",
  time: "09:00",
  files: [],
  network: "Instagram",
  state: "Lista",
  format: "Post",
};
test("calendar validates leap days and invalid dates", () => {
  assert.equal(validDate("2028-02-29"), true);
  for (const date of ["2027-02-29", "2027-03-32", "x"])
    assert.equal(validDate(date), false);
});
test("scheduled entries and time require a date", () => {
  assert.throws(() => validate({ ...item, date: "" }));
  assert.throws(() =>
    validate({ ...item, date: "", time: "", state: "Programada" }),
  );
  assert.throws(() => validate({ ...item, time: "24:00" }));
  assert.equal(validate(item), item);
});
test("combines filters and ignores accents", () => {
  assert.equal(
    selectPosts([item], {
      network: "Instagram",
      query: "arbol",
      month: "2027-01",
      format: "Post",
    }).length,
    1,
  );
  assert.equal(
    selectPosts([item], { network: "TikTok", query: "diseno" }).length,
    0,
  );
});
test("orders upcoming, past and undated posts without mutating source", () => {
  let dates = ["", "2027-01-01", "2027-03-01", "2027-02-01", "2027-01-15"],
    posts = dates.map((date) => ({ ...item, date }));
  assert.deepEqual(
    selectPosts(posts, {}, "2027-02-01").map((x) => x.date),
    ["2027-02-01", "2027-03-01", "2027-01-15", "2027-01-01", ""],
  );
  assert.deepEqual(
    posts.map((x) => x.date),
    dates,
  );
});
test("CSV protects spreadsheet cells and preserves quotes", () => {
  let out = csv([{ ...item, caption: " =1+2", title: 'a"b' }]);
  assert.ok(out.includes('"a""b"'));
  assert.ok(out.includes("' =1+2"));
});
test("groups assets, orders by number and excludes references", () => {
  const file = (name) => ({
    name: name.split("/").pop(),
    webkitRelativePath: "Studio/2027-01-01 · Carrusel · Fiesta/" + name,
    type: "image/png",
  });
  const [g] = folderGroups(
    ["PUBLICAR/10.png", "PUBLICAR/2.png", "REFERENCIA/3.png", "Texto.txt"].map(
      (n) => ({
        ...file(n),
        type: n.endsWith(".txt") ? "text/plain" : "image/png",
      }),
    ),
  );
  assert.equal(g.title, "Fiesta");
  assert.equal(g.date, "2027-01-01");
  assert.equal(g.caption.name, "Texto.txt");
  assert.deepEqual(
    g.files.map((f) => f.name),
    ["2.png", "10.png"],
  );
});
test("rejects executable formats", () => {
  assert.ok(allowed("video/mp4"));
  assert.equal(allowed("image/svg+xml"), false);
  assert.throws(() =>
    validate({ ...item, files: [new Blob(["x"], { type: "text/html" })] }),
  );
});
import { weekPlan, copyDraft } from "../src/model.js";
test("weekly plan rolls into next year and counts ready posts", () => {
  const days = weekPlan(
    ["Programada", "Lista", "Publicada", "Por revisar"].map((state) => ({
      date: "2027-01-01",
      state,
    })),
    "2026-12-30",
  );
  assert.equal(days.length, 7);
  assert.deepEqual(days[2], { date: "2027-01-01", count: 4, ready: 3 });
  assert.equal(days[6].date, "2027-01-05");
});
test("duplicate is independent and cannot inherit scheduling or favorites", () => {
  const draft = copyDraft({
    ...item,
    id: "old",
    star: true,
    state: "Programada",
  });
  assert.equal(draft.state, "Borrador");
  assert.equal(draft.date, "");
  assert.equal(draft.id, undefined);
  assert.equal(draft.star, undefined);
  assert.notEqual(draft.files, item.files);
});
