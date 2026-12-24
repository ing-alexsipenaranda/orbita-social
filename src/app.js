import { openDesk } from "./desk.js";
import { auditPosts } from "./planning.js";
import { icon } from "./icons.js";
import {
  dateKey,
  weekPlan,
  copyDraft,
  selectPosts,
  validate,
  formats,
  networks,
  statuses,
  folderGroups,
  csv,
} from "./model.js";
import { transact, backup } from "./storage.js";
import { demoPosts } from "./demo.js";
const $ = (s) => document.querySelector(s),
  modal = $("#modal"),
  today = dateKey(new Date()),
  esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const opt = (v, t = v) =>
    '<option value="' + esc(v) + '">' + esc(t) + "</option>",
  options = (arr) => arr.map((x) => opt(x)).join("");
const palette = [
  "#287c76",
  "#7252de",
  "#c14878",
  "#3371c6",
  "#b25b2c",
  "#6a7283",
];
const color = (b) => palette[projects.indexOf(b) % palette.length],
  logo = (b) =>
    '<i style="--b:' +
    color(b) +
    '">' +
    esc(b.slice(0, 2).toUpperCase()) +
    "</i>";
const formatDate = (
    d,
    opts = { day: "numeric", month: "short", year: "numeric" },
  ) =>
    d ? new Date(d + "T12:00:00").toLocaleDateString("es", opts) : "Sin fecha",
  monthName = (m) => formatDate(m + "-01", { month: "long", year: "numeric" });
let space = localStorage.getItem("space") === "personal" ? "personal" : "demo",
  posts = [],
  projects = [],
  filtered = [],
  view = 0,
  tab = "",
  brand = "",
  format = "",
  timer,
  urls = new Map(),
  activeSlide;
const tabs = ["", "Favoritos", "Por revisar", "Programada", "Publicada"];
function notify(t) {
  $("#toast").textContent = t;
  $("#toast").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").hidden = true), 3800);
}
function report(e) {
  console.error(e);
  if (modal.open) alert(e.message);
  else notify(e.message);
}
window.addEventListener("unhandledrejection", (e) => report(e.reason));
function url(f) {
  if (!urls.has(f)) urls.set(f, URL.createObjectURL(f));
  return urls.get(f);
}
function release() {
  for (const u of urls.values()) URL.revokeObjectURL(u);
  urls.clear();
}
function reset() {
  brand = tab = format = "";
  focusDate = "";
  weekStart = today;
  for (let s of ["#network", "#state", "#month", "#search"]) $(s).value = "";
  $("#sort").selectedIndex = 0;
  $("#filters").classList.remove("expanded");
  pickedDay = "";
  view = 0;
}
async function commit(action) {
  const records = await transact(space, action);
  release();
  posts = records;
  projects = [...new Set(posts.map((x) => x.brand))].sort();
  if (!projects.includes(brand)) brand = "";
  draw();
}
async function load() {
  reset();
  if (
    space === "demo" &&
    !localStorage.getItem("seeded") &&
    !(await transact(space)).length
  ) {
    const samples = await demoPosts();
    await commit((store) => samples.forEach((p) => store.put(p)));
    localStorage.setItem("seeded", "1");
  } else await commit();
}
const tag = (p) =>
  '<span class="tag" style="--c:' +
  ["#606580", "#b15918", "#287c76", "#7252de", "#147647"][
    statuses.indexOf(p.state)
  ] +
  '">' +
  p.state +
  "</span>";
const when = (p) => formatDate(p.date) + (p.time ? " · " + p.time : "");
function thumbnail(p) {
  let f = p.files[0];
  return !f
    ? '<div class="placeholder">' + esc(p.brand) + "</div>"
    : f.type.startsWith("video")
      ? '<video muted preload="metadata" src="' + url(f) + '#t=0.2"></video>'
      : '<img loading="lazy" alt="' + esc(p.title) + '" src="' + url(f) + '">';
}
function card(p) {
  return `<article tabindex="0" draggable="true" data-open="${p.id}" class="card"><div class="pic">${thumbnail(p)}<span class="badge">${icon([6, 5, 4, 7][formats.indexOf(p.format)])}${p.format} ${p.files.length > 1 ? "· " + p.files.length : ""}</span><button data-star="${p.id}" aria-label="Favorito" aria-pressed="${!!p.star}">${icon(3, p.star)}</button></div><div class="info"><div class="row">${logo(p.brand)}${esc(p.brand)}<small class="social" data-network="${p.network}">${p.network}</small></div><h3>${esc(p.title)}</h3><button class="clone" title="Duplicar como borrador" data-copy="${p.id}">${icon(5)}</button><div class="bar"><small>${when(p)}</small>${tag(p)}</div></div></article>`;
}
let focusDate = "",
  weekStart = today;
function weekly(items) {
  const days = weekPlan(items, weekStart);
  const total = days.reduce((sum, d) => sum + d.count, 0),
    done = days.reduce((sum, d) => sum + d.ready, 0);
  const range = days.map((d) =>
    formatDate(d.date, { day: "numeric", month: "short" }),
  );
  return `<div class="orbitArt" aria-hidden="true"><b></b><span>✦</span></div>
 <div class="summary"><div class="eyebrow">AGENDA · ${range[0]} — ${range[6]}</div>
 <strong>${total ? total + (total === 1 ? " publicación" : " publicaciones") : "Semana libre"}</strong>
 <div class="meter"><div style="width:${total ? (done / total) * 100 : 0}%"></div></div>
 <div>${total ? done + " de " + total + " listas, programadas o publicadas" : "Selecciona un día para crear contenido"}</div></div>
 <div class="timeline"><div class="bar"><button data-week="0">${weekStart === today ? "Próximos 7 días" : "Volver a hoy"}</button><div><button data-week="-7" aria-label="Semana anterior">←</button><button data-week="7" aria-label="Semana siguiente">→</button></div></div>
 <div class="days">${days.map((d) => `<button data-focus="${d.date}" aria-pressed="${focusDate === d.date}" class="${d.date === today ? "now" : ""}" title="${d.count} publicaciones"><span>${formatDate(d.date, { weekday: "short" }).replace(".", "")}</span><b>${+d.date.slice(8)}</b><span class="dots">${d.count ? "<em></em>".repeat(Math.min(d.count, 3)) : "+"}</span></button>`).join("")}</div></div>`;
}

const compact = matchMedia("(max-width: 880px)");
let pickedDay = "",
  lane = "",
  dense = localStorage.getItem("orbita.compact") === "1";
const viewNames = ["Galería", "Calendario", "Lista", "Tablero"];
function quickList(items) {
  return (
    '<div class="quickList">' +
    items
      .map(
        (p) =>
          `<button data-open="${p.id}">${thumbnail(p)}<span><small>${esc(p.brand)} · ${p.format}</small><b>${esc(p.title)}</b><small>${when(p)}</small></span>${tag(p)}</button>`,
      )
      .join("") +
    "</div>"
  );
}
function mobileMonth(m) {
  const [y, n] = m.split("-").map(Number),
    days = new Date(y, n, 0).getDate(),
    offset = (new Date(y, n - 1, 1).getDay() + 6) % 7;
  if (!pickedDay.startsWith(m))
    pickedDay = today.startsWith(m)
      ? today
      : filtered.map((p) => p.date).sort()[0] || m + "-01";
  const selected = filtered
    .filter((p) => p.date === pickedDay)
    .sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
  let cells =
    ["L", "M", "X", "J", "V", "S", "D"]
      .map((x) => "<b>" + x + "</b>")
      .join("") + "<span></span>".repeat(offset);
  for (let i = 1; i <= days; i++) {
    const d = m + "-" + String(i).padStart(2, "0"),
      entries = filtered.filter((p) => p.date === d);
    cells += `<button data-pick="${d}" aria-label="${formatDate(d)}, ${entries.length} publicaciones" aria-pressed="${pickedDay === d}" class="${d === today ? "isToday" : ""}">${i}<span>${entries
      .slice(0, 4)
      .map((p) => '<em style="background:' + color(p.brand) + '"></em>')
      .join("")}</span></button>`;
  }
  return `<div class="bar monthTitle"><b>${monthName(m)}</b><div><button data-step="-1" aria-label="Mes anterior">←</button><button data-step="0">Hoy</button><button data-step="1" aria-label="Mes siguiente">→</button></div></div><div class="pocket">${cells}</div><div class="bar picked"><b>${formatDate(pickedDay)} · ${selected.length}</b><button class="primary" data-create="${pickedDay}">＋ Crear</button></div>${selected.length ? quickList(selected) : "<p>Sin publicaciones para este día con los filtros actuales.</p>"}`;
}
function mobileBoard() {
  const choices = statuses.filter((s) => filtered.some((p) => p.state === s));
  if (!choices.includes(lane)) lane = choices[0];
  const items = filtered.filter((p) => p.state === lane);
  return `<div class="bar picked"><select aria-label="Columna del tablero" id="lane">${choices.map((s) => opt(s, s + " · " + filtered.filter((p) => p.state === s).length)).join("")}</select><small>Cambiar estado</small></div><div class="lanes">${items.map((p) => `<div>${quickList([p])}<select aria-label="Estado de ${esc(p.title)}" data-move="${p.id}">${statuses.map((s) => "<option " + (s === p.state ? "selected" : "") + ">" + s + "</option>").join("")}</select></div>`).join("")}</div>`;
}
function responsiveControls() {
  $("#projectBar").innerHTML = ["", ...projects]
    .map(
      (b, i) =>
        `<button class="${brand === b ? "active" : ""}" data-brand="${i}">${b ? logo(b) : icon(5)}${esc(b || "Todos")}</button>`,
    )
    .join("");
  const active = $("#projectBar .active");
  if (active) $("#projectBar").scrollLeft = Math.max(0, active.offsetLeft - 12);
  $("#dock").innerHTML = viewNames
    .map(
      (label, i) =>
        `<button aria-pressed="${view === i}" data-view="${i}">${icon([0, 1, 2, 5][i])}${label}</button>`,
    )
    .join("");
  $("#result").classList.toggle("dense", dense);
  $("#density").hidden = view !== 0;
  $("#density").textContent = dense ? "Ampliar" : "Compactar";
  const num =
    ["#network", "#state", "#month"].filter((s) => $(s).value).length +
    Number($("#sort").selectedIndex !== 0);
  $("#tune").textContent =
    ($("#filters").classList.contains("expanded")
      ? "Cerrar filtros"
      : "Filtros") + (num ? " · " + num : "");
  $("#tune").setAttribute(
    "aria-expanded",
    $("#filters").classList.contains("expanded"),
  );
  $("#smallCount").textContent = filtered.length + " piezas";
  if (!compact.matches) return;
  if (view === 1) $("#result").innerHTML = mobileMonth($("#month").value);
  if (view === 2 && filtered.length)
    $("#result").innerHTML = quickList(filtered);
  if (view === 3 && filtered.length) {
    $("#result").innerHTML = mobileBoard();
    $("#lane").value = lane;
  }
}
compact.addEventListener("change", () => {
  $("#side").classList.remove("open");
  draw();
});
$("#tune").onclick = () => {
  $("#filters").classList.toggle("expanded");
  responsiveControls();
};
$("#density").onclick = () => {
  dense = !dense;
  localStorage.setItem("orbita.compact", dense ? "1" : "0");
  responsiveControls();
};
$("#result").onchange = async (e) => {
  const el = e.target;
  if (el.id === "lane") {
    lane = el.value;
    responsiveControls();
    return;
  }
  if (!el.dataset.move) return;
  const p = posts.find((p) => p.id === el.dataset.move);
  try {
    const next = validate({ ...p, state: el.value });
    await commit((s) => s.put(next));
    notify("Estado actualizado · " + next.state);
  } catch (error) {
    el.value = p.state;
    notify(error.message);
  }
};

// Review a snapshot of the current selection without opening an editor.
const reader = $("#reader");
$("#review").onclick = () => {
  const items = filtered.slice();
  if (!items.length) return;
  let index = 0,
    frame = 0;
  function show() {
    const p = items[index];
    reader.innerHTML = `
   <div class="reviewTop"><strong aria-live="polite">Publicación ${index + 1} de ${items.length}</strong>
   <button aria-label="Cerrar revisión" data-end>✕</button></div>
   <progress value="${index + 1}" max="${items.length}" aria-label="Progreso"></progress>
   <div class="reviewBody"><div class="screen"></div>
   <div class="story"><strong>${esc(p.brand)} · ${esc(p.format)}</strong><h2>${esc(p.title)}</h2>
   <small>${esc(when(p))} · ${esc(p.state)}</small>
   <p>${esc(p.caption || "Sin descripción")}</p>
   ${p.caption ? "<button data-clip>Copiar texto</button>" : ""}</div></div>
   <div class="reviewFoot"><button data-post="-1" ${index === 0 ? "disabled" : ""}>← Anterior</button>
   ${index === items.length - 1 ? '<button class="primary" data-end>Terminar ✓</button>' : '<button class="primary" data-post="1">Siguiente →</button>'}</div>`;
    frame = 0;
    showFrame();
    reader.scrollTop = 0;
  }
  function showFrame() {
    const files = items[index].files,
      f = files[frame],
      screen = reader.querySelector(".screen");
    screen.replaceChildren();
    if (!f) {
      screen.textContent = "Sin archivo multimedia";
      return;
    }
    const media = document.createElement(
      f.type.startsWith("video") ? "video" : "img",
    );
    media.src = url(f);
    media.controls = true;
    media.playsInline = true;
    media.alt = items[index].title;
    screen.append(media);
    if (files.length > 1) {
      screen.insertAdjacentHTML(
        "beforeend",
        `<div><button data-frame="-1" aria-label="Lámina anterior">‹</button>
   <span aria-live="polite">${frame + 1} / ${files.length}</span><button data-frame="1" aria-label="Lámina siguiente">›</button></div>`,
      );
    }
  }
  function move(step) {
    if (!items[index + step]) return;
    index += step;
    show();
    reader.focus({ preventScroll: true });
  }
  function slide(step) {
    const count = items[index].files.length;
    if (count < 2) return;
    frame = (frame + step + count) % count;
    showFrame();
  }
  reader.onclick = async (e) => {
    e.stopPropagation();
    const btn = e.target.closest("button");
    if (!btn) return;
    const a = btn.dataset;
    if ("end" in a) return reader.close();
    if (a.post) return move(Number(a.post));
    if (a.frame) return slide(Number(a.frame));
    if ("clip" in a) {
      try {
        await navigator.clipboard.writeText(items[index].caption);
        btn.textContent = "Copiado ✓";
      } catch {
        const r = document.createRange();
        r.selectNodeContents(reader.querySelector(".story p"));
        getSelection().removeAllRanges();
        getSelection().addRange(r);
        btn.textContent = "Texto seleccionado";
      }
    }
  };
  reader.onkeydown = (e) => {
    e.stopPropagation();
    if (
      e.target.matches("video") ||
      !["ArrowRight", "ArrowLeft"].includes(e.key)
    )
      return;
    e.preventDefault();
    (e.shiftKey ? slide : move)(e.key === "ArrowRight" ? 1 : -1);
  };
  let start;
  reader.ontouchstart = (e) =>
    (start =
      e.touches.length === 1 && e.target.matches(".screen img")
        ? e.touches[0]
        : null);
  reader.ontouchend = (e) => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX,
      dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy))
      (items[index].files.length > 1 ? slide : move)(dx < 0 ? 1 : -1);
  };
  reader.onclose = () => {
    reader.replaceChildren();
    reader.onclick =
      reader.onkeydown =
      reader.ontouchstart =
      reader.ontouchend =
        null;
  };
  show();
  reader.showModal();
};

function launchDesk(initial) {
  openDesk({
    all: posts,
    selection: filtered,
    modal,
    esc,
    formatDate,
    edit,
    initial,
    thumbnail,
    currentBrand: brand,
    locked: () => false,
    save: async (rows) => {
      rows.forEach(validate);
      await commit((store) => rows.forEach((row) => store.put(row)));
      notify(rows.length + " fechas guardadas");
    },
  });
}
$("#planDesk").onclick = () => launchDesk("map");
$("#auditDesk").onclick = () => launchDesk("check");
function draw() {
  const month = $("#month"),
    cal = view === 1,
    m = cal && month.value.length !== 7 ? today.slice(0, 7) : month.value;
  let months = [
    ...new Set(
      posts
        .filter((p) => p.date)
        .map((p) => p.date.slice(0, 7))
        .concat(m.length === 7 ? m : today.slice(0, 7)),
    ),
  ].sort();
  month.innerHTML =
    opt("", "Todas las fechas") +
    months.map((x) => opt(x, monthName(x))).join("") +
    opt("-", "Sin fecha");
  month.value = m;
  $("#sort").hidden = cal;
  $("#nav").innerHTML = tabs
    .map(
      (t, i) =>
        `<button data-tab="${i}" class="${t === tab ? "active" : ""}">${icon([0, 3, 7, 1, 13][i])}${["Biblioteca", "Favoritos", "Por revisar", "Programadas", "Publicadas"][i]}<span>${selectPosts(posts, { tab: t }).length}</span></button>`,
    )
    .join("");
  $("#brands").innerHTML = ["", ...projects]
    .map(
      (b, i) =>
        `<button data-brand="${i}" class="${brand === b ? "active" : ""}">${b ? logo(b) : icon(5)}${esc(b || "Todos los proyectos")}<span>${posts.filter((p) => !b || p.brand === b).length}</span></button>`,
    )
    .join("");
  $("#workspace").textContent =
    space === "demo" ? "Demo · Ir a mi espacio ↗" : "Mi espacio · Ver demo";
  $("#mode").innerHTML =
    icon(5) + (space === "demo" ? "Ir a mi espacio" : "Ver demostración");
  $("#title").textContent = brand || tab || "Biblioteca de contenido";
  $("#subtitle").textContent =
    (space === "demo" ? "Demostración" : "Mi espacio") +
    "  ·  " +
    projects.length +
    " proyectos  ·  " +
    posts.length +
    " publicaciones locales";
  $("#views").innerHTML = ["Galería", "Calendario", "Lista", "Tablero"]
    .map(
      (t, i) =>
        `<button class="${i === view ? "on" : ""}" data-view="${i}">${icon([0, 1, 2, 5][i])}${t}</button>`,
    )
    .join("");
  const list = selectPosts(posts, {
    brand,
    tab,
    query: $("#search").value,
    month: m,
    state: $("#state").value,
    network: $("#network").value,
    sort: $("#sort").selectedIndex,
  });
  const showPlan = view === 0 && !m && !(compact.matches && $("#search").value);
  $("#agenda").hidden = !showPlan;
  if (!showPlan) focusDate = "";
  if (showPlan)
    $("#agenda").innerHTML = weekly(
      list.filter((x) => !format || x.format === format),
    );
  $("#focus").innerHTML = focusDate
    ? `<button data-focus="${focusDate}">${formatDate(focusDate)} ×</button><button data-create="${focusDate}">＋ Crear para este día</button>`
    : "";
  $("#stats").innerHTML = ["", ...formats]
    .map(
      (t, i) =>
        `<button data-format="${t}" class="${format === t ? "chosen" : ""}"><i style="--b:${palette[i]}">${icon([0, 6, 5, 4, 7][i])}</i><span><small>${["Todas", "Posts", "Carruseles", "Reels", "Historias"][i]}</small><b>${list.filter((p) => !t || p.format === t).length}</b></span></button>`,
    )
    .join("");
  filtered = list.filter(
    (p) =>
      (!format || format === p.format) && (!focusDate || focusDate === p.date),
  );
  const warnings = auditPosts(posts, dateKey(new Date()));
  const flagged = filtered.filter((p) => warnings.get(p.id)?.length).length;
  $("#auditDesk").hidden = !flagged;
  $("#auditDesk").textContent =
    flagged + (flagged === 1 ? " con alerta" : " con alertas");
  $("#review").hidden = !filtered.length;
  $("#review").textContent = "Revisar selección · " + filtered.length;
  $("#count").textContent = filtered.length + " resultados";
  if (compact.matches && (cal || (filtered.length && view !== 0))) {
    responsiveControls();
    return;
  }
  $("#result").innerHTML = cal
    ? calendar(m)
    : !filtered.length
      ? `<center><h2>${posts.length ? "Sin coincidencias" : "Tu primer proyecto empieza aquí"}</h2><p>${posts.length ? "Ajusta los filtros o prueba otra búsqueda." : "Crea una publicación o importa una carpeta con tus imágenes y vídeos."}</p><button data-empty class="primary">${posts.length ? "Limpiar filtros" : "Crear publicación"}</button></center>`
      : view === 3
        ? '<p>Arrastra las tarjetas para cambiar su estado local.</p><div class="board">' +
          statuses
            .map(
              (s) =>
                `<div data-drop="${s}"><b>${s}</b>${filtered
                  .filter((p) => p.state === s)
                  .map(card)
                  .join("")}</div>`,
            )
            .join("") +
          "</div>"
        : view === 2
          ? '<div class="list">' +
            filtered
              .map(
                (p) =>
                  `<button data-open="${p.id}">${thumbnail(p)}${logo(p.brand)}<b>${esc(p.title)}</b>${p.network} · ${p.format}${tag(p)}<small>${when(p)}</small></button>`,
              )
              .join("") +
            "</div>"
          : '<div id="grid">' + filtered.map(card).join("") + "</div>";
  responsiveControls();
}
function calendar(m) {
  let [y, n] = m.split("-").map(Number),
    days = new Date(y, n, 0).getDate(),
    offset = (new Date(y, n - 1, 1).getDay() + 6) % 7;
  let html =
    '<div class="bar"><h2>' +
    monthName(m) +
    '</h2><div><button data-step="-1">←</button><button data-step="0">Hoy</button><button data-step="1">→</button></div></div><div class="month">' +
    ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]
      .map((x) => "<strong>" + x + "</strong>")
      .join("");
  for (
    let i = 1 - offset;
    i <= Math.ceil((offset + days) / 7) * 7 - offset;
    i++
  ) {
    let d = m + "-" + String(i).padStart(2, "0");
    html +=
      i < 1 || i > days
        ? '<div class="off"></div>'
        : `<div data-day="${d}" class="${d === today ? "today" : ""}"><button class="day" data-create="${d}" title="Crear publicación">${i} ＋</button>${filtered
            .filter((p) => p.date === d)
            .map(
              (p) =>
                `<button draggable="true" data-open="${p.id}" style="--b:${color(p.brand)}" title="${esc(p.brand + " · " + p.title)}">${esc((p.time || p.brand) + " · " + p.title)}</button>`,
            )
            .join("")}</div>`;
  }
  return html + "</div>";
}
const closeBtn = '<button title="Cerrar" data-close>' + icon(10) + "</button>";
function edit(post = {}, date = "") {
  let p = {
      id: crypto.randomUUID(),
      title: "",
      brand,
      caption: "",
      network: $("#network").value || "Instagram",
      state: "Borrador",
      format: format || "Post",
      date,
      time: "",
      files: [],
      ...post,
    },
    files = p.files,
    slide = 0;
  modal.innerHTML = `<div class="detail"><div class="stage"></div><form class="edit"><div class="bar editHeading"><b>${post.id ? "Editar publicación" : "Nueva publicación"} · ${space === "demo" ? "Demo" : "Personal"}</b>${closeBtn}</div>
 <label>Título<input required maxlength="150" name="title" value="${esc(p.title)}"></label>
 <label>Proyecto<input list="projects" required maxlength="64" name="brand" placeholder="Escribe un nombre nuevo o elige uno" value="${esc(p.brand)}"></label><datalist id="projects">${options(projects)}</datalist>
 <div class="row"><label>Red<select name="network">${options(networks)}</select></label><label>Formato<select name="format">${options(formats)}</select></label></div>
 <div class="row"><label>Fecha<input type="date" name="date" value="${p.date}"></label><label>Hora local<input type="time" name="time" value="${p.time}"></label></div>
 <label>Estado<select name="state">${options(statuses)}</select></label>
 <label>Imágenes o vídeos · reemplazar selección<input id="files" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime"></label>
 <div class="bar"><b>Texto</b><small id="length"></small><button type="button" id="copy">Copiar texto</button></div><textarea aria-label="Texto" rows="5" name="caption">${esc(p.caption)}</textarea>
 <small>Guardado en este navegador. No envía contenido a redes.</small><div class="bar editFooter">${post.id ? '<button type="button" id="delete">Eliminar</button><button type="button" id="duplicate">Duplicar</button>' : ""}<button class="primary" type="submit">Guardar</button></div></form></div>`;
  const form = $("form");
  const stage = $(".stage");
  let touch = null;
  stage.ontouchstart = (e) => {
    touch =
      e.target.matches("img") && e.touches.length === 1 ? e.touches[0] : null;
  };
  stage.ontouchend = (e) => {
    if (!touch || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touch.clientX,
      dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5)
      activeSlide(dx < 0 ? 1 : -1);
    touch = null;
  };
  stage.ontouchcancel = () => (touch = null);
  modal.scrollTop = 0;

  $("[data-close]").type = "button";
  for (let k of ["network", "format", "state"]) form.elements[k].value = p[k];
  function preview() {
    let f = files[slide];
    $(".stage").innerHTML = !f
      ? '<button id="addFile">＋ Añadir imágenes o vídeo</button>'
      : (f.type.startsWith("video")
          ? '<video controls playsinline src="' + url(f) + '"></video>'
          : '<img alt="Vista previa" src="' + url(f) + '">') +
        `<div class="row"><button data-slide="-1">←</button>${slide + 1} / ${files.length}<button data-slide="1">→</button><a download="orbita-${slide + 1}.${f.type.split("/")[1]}" href="${url(f)}">Descargar</a><button id="remove">Quitar</button></div>`;
    if (files.length > 1) {
      const picker = document.createElement("div");
      picker.className = "frames";
      picker.innerHTML = files
        .map(
          (item, i) =>
            `<button aria-label="Lámina ${i + 1}" aria-pressed="${i === slide}" type="button">${item.type.startsWith("image") ? '<img alt="" src="' + url(item) + '">' : i + 1}</button>`,
        )
        .join("");
      stage.append(picker);
      Array.from(picker.children).forEach(
        (btn, i) =>
          (btn.onclick = () => {
            slide = i;
            preview();
          }),
      );
      picker.scrollLeft =
        picker.children[slide].offsetLeft - picker.clientWidth / 2 + 22;
    } else
      stage.querySelectorAll("[data-slide]").forEach((b) => (b.hidden = true));
    if (f)
      $("#remove").onclick = () => {
        files = files.filter((_, i) => i !== slide);
        slide = 0;
        preview();
      };
    else $("#addFile").onclick = () => $("#files").click();
  }
  activeSlide = (step) => {
    if (files.length) {
      slide = (slide + step + files.length) % files.length;
      preview();
    }
  };
  $("#files").onchange = (e) => {
    files = [...e.target.files];
    slide = 0;
    if (files.length > 1) form.elements.format.value = "Carrusel";
    else if (files[0]?.type.startsWith("video"))
      form.elements.format.value = "Reel";
    preview();
  };
  $("#copy").onclick = async (e) => {
    let c = form.elements.caption;
    try {
      await navigator.clipboard.writeText(c.value);
      e.target.textContent = "Copiado ✓";
    } catch {
      c.select();
      e.target.textContent = "Usa Ctrl/Cmd + C";
    }
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const item = { ...p, ...Object.fromEntries(new FormData(form)), files };
    item.title = item.title.trim();
    item.brand = item.brand.trim();
    validate(item);
    await commit((s) => s.put(item));
    if (!filtered.some((x) => x.id === item.id)) {
      reset();
      draw();
    }
    modal.close();
    notify(
      "Publicación guardada en " +
        (space === "demo" ? "la demo" : "tu espacio"),
    );
  };
  const countText = () =>
    ($("#length").textContent =
      Array.from(form.elements.caption.value).length + " caracteres");
  form.elements.caption.oninput = countText;
  countText();
  if (post.id)
    $("#duplicate").onclick = () => {
      const draft = copyDraft({
        ...p,
        ...Object.fromEntries(new FormData(form)),
        files,
      });
      edit(draft);
    };
  if (post.id)
    $("#delete").onclick = async () => {
      if (confirm("¿Eliminar esta publicación del navegador?")) {
        await commit((s) => s.delete(post.id));
        modal.close();
      }
    };
  preview();
  if (!modal.open) modal.showModal();
}
function download(name, value) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([value], { type: "application/octet-stream" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
$("#help").onclick = () => {
  modal.innerHTML = `<div class="edit"><div class="bar"><h2>Guía y respaldo</h2>${closeBtn}</div><p>En una pantalla pequeña usa la barra inferior para cambiar de vista. Toca un día del calendario y desliza las imágenes del carrusel. En el tablero cambia el estado con el selector de cada pieza. Pulsa / para buscar o N para crear. Selecciona un día de la agenda para ver sus piezas y vuelve a pulsarlo para quitar el filtro. El progreso semanal incluye las piezas listas, programadas o publicadas. La demo y tu espacio personal están separados. Los datos viven en IndexedDB en este navegador y dirección. Un cambio de navegador o borrar los datos del sitio puede dejarte sin acceso. Guarda una copia antes.</p><p>Importa una carpeta por proyecto, con una subcarpeta por publicación. Añade imágenes o vídeos y, opcionalmente, Texto.txt. Usa el calendario para cambiar fechas y el tablero para mover estados. Las fechas y estados son editoriales, sin conexión a las redes.</p><p>El CSV contiene solo la selección visible. El respaldo JSON incluye los archivos de todo el espacio activo. Guárdalo en privado. Para vídeos grandes conserva también los originales.</p>${space === "demo" ? '<button id="reseed">Restablecer demo</button>' : ""}<button class="primary" id="backup">Respaldar espacio actual</button><label>Restaurar JSON en este espacio<input type="file" id="restore" accept=".json"></label></div>`;
  if (!modal.open) modal.showModal();
  if ($("#reseed"))
    $("#reseed").onclick = async () => {
      if (
        !confirm(
          "¿Reemplazar la demostración con los ejemplos nuevos? Se perderán los cambios de la demo. Tu espacio personal se conserva.",
        )
      )
        return;
      const samples = await demoPosts();
      reset();
      await commit((s) => {
        s.clear();
        samples.forEach((p) => s.put(p));
      });
      modal.close();
    };
  $("#backup").onclick = async () =>
    download("orbita-" + space + "-" + today + ".json", await backup(posts));
  $("#restore").onchange = async (e) => {
    let obj = JSON.parse(await e.target.files[0].text());
    if (obj.version !== 1 || !Array.isArray(obj.posts))
      throw Error("Respaldo incompatible");
    let restored = obj.posts.map((p) => {
      let files = p.files.map((uri) => {
        if (!/^data:[a-z]+\/[a-z0-9]+;base64,/.test(uri))
          throw Error("Archivo no válido");
        const [meta, content] = uri.split(",");
        return new Blob(
          [Uint8Array.from(atob(content), (c) => c.charCodeAt(0))],
          { type: meta.slice(5, -7) },
        );
      });
      return validate({
        ...p,
        files,
        id: crypto.randomUUID(),
        source: typeof p.source === "string" ? p.source : "",
      });
    });
    if (
      confirm(
        "¿Reemplazar las " +
          posts.length +
          " publicaciones del espacio actual por " +
          restored.length +
          " del respaldo?",
      )
    ) {
      reset();
      await commit((s) => {
        s.clear();
        restored.forEach((p) => s.put(p));
      });
      modal.close();
    }
  };
};
$("#export").onclick = () =>
  download("orbita-" + today + ".csv", csv(filtered));
$("#import").onclick = () => $("#folder").click();
$("#folder").onchange = async (e) => {
  const groups = folderGroups([...e.target.files]);
  e.target.value = "";
  if (!groups.length)
    return notify("No encontramos imágenes o vídeos compatibles.");
  const fresh = groups.filter((g) => !posts.some((p) => p.source === g.id));
  if (!fresh.length) return notify("Estas carpetas ya están importadas.");
  const project = prompt(
    "Se importarán " +
      fresh.length +
      " publicaciones locales en " +
      (space === "demo" ? "la demo" : "tu espacio") +
      ". Nombre del proyecto:",
    fresh[0].brand,
  )?.trim();
  if (!project) return;
  const batch = await Promise.all(
    fresh.map(async (g) =>
      validate({
        id: crypto.randomUUID(),
        brand: project,
        title: g.title,
        format: g.format,
        network: "Instagram",
        caption: g.caption
          ? (await g.caption.text()).split("===")[0].trim()
          : "",
        date: g.date,
        time: "",
        state: "Borrador",
        source: g.id,
        files: g.files,
      }),
    ),
  );
  reset();
  brand = project;
  await commit((s) => batch.forEach((p) => s.put(p)));
  notify(batch.length + " publicaciones importadas");
};
const createHere = () =>
  edit({}, compact.matches && view === 1 ? pickedDay : focusDate);
$("#new").onclick = createHere;
$("#import").insertAdjacentHTML("afterbegin", icon(11));
$("#help").insertAdjacentHTML("afterbegin", icon(12));
$("#workspace").onclick = () => $("#mode").click();
$("#export").insertAdjacentHTML("afterbegin", icon(9));
$("#mode").onclick = async () => {
  space = space === "demo" ? "personal" : "demo";
  localStorage.setItem("space", space);
  $("#side").classList.remove("open");
  await load();
};
$("#theme").onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.className);
};
if (localStorage.getItem("theme") === "dark")
  document.body.classList.add("dark");
$("#search").placeholder = "Buscar contenido…";
$("#search").title = "Pulsa / para buscar";
$("#new").title = "Nueva publicación (N)";
$("#search").before(document.createRange().createContextualFragment(icon(8)));
$("#state").innerHTML = opt("", "Todos los estados") + options(statuses);
$("#network").innerHTML = opt("", "Todas las redes") + options(networks);
$("#search").oninput =
  $("#sort").onchange =
  $("#network").onchange =
  $("#state").onchange =
    draw;
let automaticMonth = false;
$("#month").onchange = (e) => {
  automaticMonth = false;
  if (e.target.value.length !== 7 && view === 1) view = 0;
  draw();
};
function shift(step) {
  if (!step) pickedDay = today;
  automaticMonth = true;
  const d = new Date($("#month").value + "-01T12:00:00");
  d.setMonth(d.getMonth() + step);
  const next = (step ? dateKey(d) : today).slice(0, 7);
  $("#month").add(new Option(monthName(next), next));
  $("#month").value = next;
}
document.addEventListener("click", async (e) => {
  let el = e.target.closest("button,[data-open]"),
    a = el?.dataset;
  if (!e.target.closest("aside,#menu")) $("#side").classList.remove("open");
  if (!el) return;
  if (el.id === "closeSide") return $("#side").classList.remove("open");
  if (el.id === "menu") return $("#side").classList.toggle("open");
  if ("close" in a) return modal.close();
  if (a.pick) {
    pickedDay = a.pick;
    responsiveControls();
    $(".picked").scrollIntoView({ block: "nearest" });
    return;
  }
  if (a.week) {
    let d = new Date(weekStart + "T12:00:00");
    d.setDate(d.getDate() + Number(a.week));
    weekStart = +a.week ? dateKey(d) : today;
    focusDate = "";
    return draw();
  }
  if (a.focus) {
    focusDate = focusDate === a.focus ? "" : a.focus;
    return draw();
  }
  if (a.copy) {
    return edit(copyDraft(posts.find((p) => p.id === a.copy)));
  }
  if (a.star) {
    let item = posts.find((p) => p.id === a.star);
    return commit((s) => s.put({ ...item, star: !item.star }));
  }
  if (a.open) return edit(posts.find((p) => p.id === a.open));
  if (a.create) return edit({}, a.create);
  if (a.slide) return activeSlide(+a.slide);
  if (a.view) {
    if (view === 1 && +a.view !== 1 && automaticMonth) $("#month").value = "";
    if (view !== 1 && +a.view === 1)
      automaticMonth = !$("#month").value || $("#month").value === "-";
    view = +a.view;
    if (compact.matches) {
      $("#filters").classList.remove("expanded");
      window.scrollTo(0, 0);
    }
  } else if (a.tab) {
    reset();
    tab = tabs[a.tab];
    $("#side").classList.remove("open");
  } else if (a.brand) {
    brand = projects[a.brand - 1] || "";
    $("#side").classList.remove("open");
  } else if ("format" in a) format = a.format;
  else if (a.step) shift(+a.step);
  else if ("empty" in a && !posts.length) return edit();
  else if (el.id === "reset" || "empty" in a) reset();
  else return;
  draw();
});
modal.onclose = () => {
  modal.innerHTML = "";
  activeSlide = null;
  for (let [f, u] of urls)
    if (!posts.some((p) => p.files.includes(f))) {
      URL.revokeObjectURL(u);
      urls.delete(f);
    }
};
document.onkeydown = (e) => {
  if (
    !modal.open &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !e.target.matches("input,textarea,select")
  ) {
    if (e.key === "/") {
      e.preventDefault();
      $("#search").focus();
      return;
    }
    if (e.key === "n") {
      e.preventDefault();
      $("#new").click();
      return;
    }
    if (e.key === "Escape") $("#side").classList.remove("open");
  }
  if (e.key === "Enter" && e.target.matches("article"))
    edit(posts.find((p) => p.id === e.target.dataset.open));
  if (
    activeSlide &&
    !e.target.matches("input,textarea,select") &&
    ["ArrowRight", "ArrowLeft"].includes(e.key)
  )
    activeSlide(e.key === "ArrowRight" ? 1 : -1);
};
document.ondragstart = (e) => {
  const card = e.target.closest("[data-open]");
  if (card) e.dataTransfer.setData("text/plain", card.dataset.open);
};
document.ondragover = (e) => {
  if (e.target.closest("[data-drop],[data-day]")) e.preventDefault();
};
document.ondrop = (e) => {
  let target = e.target.closest("[data-drop],[data-day]");
  if (!target) return;
  e.preventDefault();
  let p = posts.find((x) => x.id === e.dataTransfer.getData("text/plain"));
  if (!p) return;
  let next = {
    ...p,
    date: target.dataset.day || p.date,
    state: target.dataset.drop || p.state,
  };
  try {
    validate(next);
    commit((s) => s.put(next));
  } catch (error) {
    notify(error.message);
  }
};
load().catch(report);
