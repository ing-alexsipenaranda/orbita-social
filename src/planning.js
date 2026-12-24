import { dateKey, validDate, normalize } from "./model.js";

export function offsetDay(day, delta) {
  if (!validDate(day)) throw Error("Elige una fecha válida.");
  const d = new Date(day + "T12:00:00");
  d.setDate(d.getDate() + delta);
  const next = dateKey(d);
  if (!validDate(next)) throw Error("La fecha queda fuera del calendario.");
  return next;
}

const slotKey = (post, day) => JSON.stringify([post.brand, post.network, day]);
const completed = (p) => ["Publicada", "Marcada localmente"].includes(p.state);
export function auditPosts(posts, now) {
  const groups = new Map(),
    issues = new Map();
  function group(key, id) {
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(id);
  }
  for (const p of posts) {
    if (completed(p)) continue;
    const flags = [];
    if (!p.date) flags.push("Sin fecha");
    else {
      if (p.date < now && p.state !== "Programada") flags.push("Fecha pasada");
      if (!p.time) flags.push("Sin hora");
      else group("time" + slotKey(p, p.date + "T" + p.time), p.id);
    }
    const caption = normalize(p.caption).replace(/\s+/g, " ").trim();
    if (!caption) flags.push("Sin texto");
    else if (caption.length >= 24) group("copy" + slotKey(p, caption), p.id);
    if (p.network === "Instagram" && Array.from(p.caption).length > 2200)
      flags.push("Texto largo");
    if (!p.files.length && (p.network === "Instagram" || p.format !== "Post"))
      flags.push("Sin archivo");
    else if (
      p.format === "Reel" &&
      (p.files.length !== 1 || !p.files[0].type.startsWith("video/"))
    )
      flags.push("Revisar vídeo");
    else if (p.format === "Carrusel" && p.files.length < 2)
      flags.push("Faltan láminas");
    else if (
      p.network === "Instagram" &&
      p.format === "Post" &&
      p.files.length > 1
    )
      flags.push("Revisar formato");
    issues.set(p.id, flags);
  }
  for (const [key, ids] of groups)
    if (ids.length > 1) {
      for (const id of ids)
        issues
          .get(id)
          .push(key.startsWith("time") ? "Misma hora" : "Texto repetido");
    }
  return issues;
}

export function planDates(
  posts,
  ids,
  { start, time, gap, workdays },
  locked = () => false,
) {
  if (!ids.length || ids.length > 50 || new Set(ids).size !== ids.length)
    throw Error("Selecciona de 1 a 50 piezas distintas.");
  if (
    !validDate(start) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    ![1, 2, 3, 7].includes(gap)
  )
    throw Error("Revisa la fecha, la hora y el intervalo.");
  const chosen = new Set(ids),
    byId = new Map(posts.map((p) => [p.id, p]));
  const occupied = new Set(
    posts
      .filter((p) => p.date && !chosen.has(p.id))
      .map((p) => slotKey(p, p.date)),
  );
  const cursor = new Map();
  return ids.map((id) => {
    const p = byId.get(id);
    if (!p || !["Borrador", "Por revisar"].includes(p.state) || locked(p))
      throw Error("La selección incluye una pieza protegida o que ya cambió.");
    const key = slotKey(p, "");
    let day = cursor.get(key) || start;
    while (
      occupied.has(slotKey(p, day)) ||
      (workdays && [0, 6].includes(new Date(day + "T12:00:00").getDay()))
    )
      day = offsetDay(day, 1);
    occupied.add(slotKey(p, day));
    cursor.set(key, offsetDay(day, gap));
    return { ...p, date: day, time };
  });
}

// Fold at UTF-8 character boundaries. Continuation lines include a leading space.
function foldLine(line) {
  let bytes = 0,
    out = "";
  const encoder = new TextEncoder();
  for (const ch of line) {
    const size = encoder.encode(ch).length;
    if (bytes + size > 75) {
      out += "\r\n ";
      bytes = 1;
    }
    out += ch;
    bytes += size;
  }
  return out;
}
const calendarText = (value) =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n?|\n/g, "\\n")
    .replace(/[,;]/g, "\\$&");
export function calendarFile(posts, stamp = new Date()) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Orbita//Plan editorial//ES",
    "CALSCALE:GREGORIAN",
  ];
  const toDay = (d) => d.replaceAll("-", "");
  for (const p of posts) {
    if (!validDate(p.date)) continue;
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + encodeURIComponent(p.id) + "@orbita.local",
      "DTSTAMP:" + stamp.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
      "SUMMARY:" + calendarText(p.brand + " · " + p.title),
      "DESCRIPTION:" +
        calendarText(p.network + " · " + p.format + " · " + p.state),
      "CLASS:PRIVATE",
      "TRANSP:TRANSPARENT",
    );
    if (p.time)
      lines.push(
        "DTSTART:" + toDay(p.date) + "T" + p.time.replace(":", "") + "00",
        "DURATION:PT15M",
      );
    else
      lines.push(
        "DTSTART;VALUE=DATE:" + toDay(p.date),
        "DTEND;VALUE=DATE:" + toDay(offsetDay(p.date, 1)),
      );
    lines.push("END:VEVENT");
  }
  if (lines.length === 4)
    throw Error("No hay publicaciones con fecha en la selección.");
  return [...lines, "END:VCALENDAR", ""].map(foldLine).join("\r\n");
}

// Estimate profile order from editorial dates, independently of the gallery filters.
export function profileAt(posts, brand, day, includeDrafts) {
  return posts
    .filter(
      (p) =>
        p.brand === brand &&
        p.network === "Instagram" &&
        p.format !== "Historia" &&
        p.date &&
        p.date <= day &&
        (completed(p) ||
          p.state === "Programada" ||
          (includeDrafts &&
            ["Borrador", "Lista", "Por revisar"].includes(p.state))),
    )
    .sort(
      (a, b) =>
        (b.date + b.time).localeCompare(a.date + a.time) ||
        a.id.localeCompare(b.id),
    );
}
