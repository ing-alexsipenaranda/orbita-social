import { dateKey } from "./model.js";
import {
  auditPosts,
  offsetDay,
  calendarFile,
  planDates,
  profileAt,
} from "./planning.js";

export function openDesk({
  all,
  selection,
  modal,
  esc,
  formatDate,
  edit,
  save,
  thumbnail,
  currentBrand,
  locked = () => false,
  initial = "map",
}) {
  const todayKey = dateKey(new Date());
  let first = todayKey,
    tabName = initial,
    filter = "",
    project = "",
    cell = null,
    changes = [],
    busy = false;
  const selected = new Set(),
    issues = auditPosts(all, todayKey);
  const visible = selection.filter((p) => issues.get(p.id)?.length);
  const editable = selection.filter(
    (p) => ["Borrador", "Por revisar"].includes(p.state) && !locked(p),
  );
  const short = (d) => formatDate(d, { day: "numeric", month: "short" });
  const when = (p) => formatDate(p.date) + " " + (p.time || "");
  const warningIndexes = new Map(visible.map((p, i) => [p.id, i]));
  const counts = new Map();
  for (const p of visible)
    for (const issue of issues.get(p.id))
      counts.set(issue, (counts.get(issue) || 0) + 1);
  const label = (p) =>
    `<span class="deskLabel"><small>${esc(p.brand)} · ${esc(p.network)} · ${esc(p.format)}</small><b>${esc(p.title)}</b><small>${esc(when(p))} · ${esc(p.state)}</small></span>`;
  const projects = [...new Set(all.map((p) => p.brand))].sort();
  const get = (s) => modal.querySelector(s);
  modal.innerHTML = `<div id="desk">
 <div class="deskHead"><div><small>ÓRBITA / PLANIFICACIÓN</small><h2>Plan editorial</h2></div><button data-dismiss aria-label="Cerrar plan editorial">✕</button></div>
 <div class="deskTabs"><button data-page="map">14 días</button><button data-page="profile">Perfil</button><button data-page="check">Revisar · ${visible.length}</button><button data-page="batch">Repartir</button></div>
 <div class="deskPane" id="mapPane">
 <div class="deskActions"><b id="deskRange"></b><div><button data-span="-14" aria-label="Dos semanas antes">←</button><button data-span="0">Hoy</button><button data-span="14" aria-label="Dos semanas después">→</button></div></div>
 <div id="matrix"></div><p class="deskHint">Todos los proyectos, sin filtros. Toca un día para ver sus piezas o crear un borrador. El punto indica una alerta.</p><div id="dayPanel"></div></div>
 <div class="deskPane" id="profilePane">
 <div class="profileControls">
 <label>Proyecto<select id="feedBrand">${projects.map((name) => `<option value="${esc(name)}">${esc(name)}</option>`).join("")}</select></label>
 <label>Hasta el día<input type="date" id="feedDate" value="${offsetDay(todayKey, 13)}"></label>
 <label class="workDays"><input type="checkbox" checked id="feedDrafts">Incluir borradores</label>
 </div>
 <div class="profileSplit">
 <div id="feedGrid"></div>
 <div class="profileLegend"><small>INSTAGRAM / SIMULACIÓN</small><h3 id="feedHeading"></h3>
 <div id="feedReport" aria-live="polite"></div>
 <p>Se muestran hasta 18 piezas según las fechas de tu biblioteca. El punto ámbar indica contenido sin programar. Toca una portada para revisar la pieza.</p>
 <p>Las historias, las piezas sin fecha y las posiciones fijadas en Instagram quedan fuera de esta simulación.</p></div>
 </div></div>
 <div class="deskPane" id="checkPane"><p class="deskHint">Análisis de las ${selection.length} piezas visibles. Los cruces también se comprueban con el resto de la biblioteca.</p>
 <div id="signals"></div><div id="attention"></div></div>
 <div class="deskPane" id="batchPane">
 <p class="deskHint">Elige hasta 50 borradores o piezas por revisar. Cada proyecto y red tiene su propia secuencia. Se omiten días ocupados y se mantienen los estados.</p>
 <div class="deskFields"><label>Desde<input id="deskStart" type="date" min="${todayKey}" value="${offsetDay(todayKey, 1)}"></label>
 <label>Hora local<input id="deskTime" type="time" value="18:00"></label>
 <label>Frecuencia<select id="deskGap"><option value="1">Diaria</option><option value="2" selected>Cada 2 días</option><option value="3">Cada 3 días</option><option value="7">Semanal</option></select></label>
 <label class="workDays"><input type="checkbox" id="working">Lunes a viernes</label></div>
 <div class="deskActions"><b id="deskTotal"></b><button id="chooseAll">Elegir hasta 50</button></div>
 <div id="deskRows"></div>
 <div class="deskActions deskEnd"><small id="deskSummary" role="status"></small><button class="primary" id="applyDates">Guardar fechas</button></div></div>
 <div class="deskBottom"><small>Solo fechas y títulos con sus datos editoriales. El calendario de destino puede sincronizarlos.</small><button id="toCalendar">Descargar selección · ICS</button></div>
 </div>`;
  const desk = get("#desk");
  let feedRows = [];
  const feedBrand = get("#feedBrand");
  if (projects.includes(currentBrand)) feedBrand.value = currentBrand;
  else if (
    selection.length &&
    selection.every((p) => p.brand === selection[0].brand)
  )
    feedBrand.value = selection[0].brand;
  function profile() {
    const account = feedBrand.value,
      until = get("#feedDate").value;
    const confirmed = profileAt(all, account, until, false);
    const withDrafts = profileAt(all, account, until, true);
    feedRows = (get("#feedDrafts").checked ? withDrafts : confirmed).slice(
      0,
      18,
    );
    get("#feedHeading").textContent = account || "Sin proyectos";
    get("#feedReport").textContent =
      confirmed.length +
      " publicadas o programadas · " +
      (withDrafts.length - confirmed.length) +
      " en preparación";
    get("#feedGrid").innerHTML = feedRows.length
      ? feedRows
          .map(
            (p, i) =>
              `<button data-tile="${i}" title="${esc(p.title)}" aria-label="${esc(p.title)} · ${p.format} · ${esc(when(p))} · ${esc(p.state)}">${thumbnail(p)}${!confirmed.includes(p) ? "<i></i>" : ""}<span>${p.format === "Carrusel" ? "▣" : p.format === "Reel" ? "▷" : ""}</span></button>`,
          )
          .join("")
      : "<p>Sin piezas de Instagram para este proyecto y fecha. Prueba otro día o incluye los borradores.</p>";
  }
  function switchPage(name) {
    if (name === "profile") profile();
    else get("#feedGrid").replaceChildren();
    tabName = name;
    for (const b of desk.querySelectorAll("[data-page]"))
      b.setAttribute("aria-pressed", String(b.dataset.page === name));
    for (const pane of desk.querySelectorAll(".deskPane"))
      pane.hidden = pane.id !== name + "Pane";
    desk.scrollTop = 0;
  }
  function matrix() {
    const days = Array.from({ length: 14 }, (_, i) => offsetDay(first, i));
    get("#deskRange").textContent =
      (first.slice(0, 4) === days[13].slice(0, 4)
        ? short(first)
        : formatDate(first)) +
      " — " +
      formatDate(days[13]);
    const byDate = new Map();
    for (const p of all) {
      const key = p.brand + "|" + p.date;
      if (!byDate.has(key)) byDate.set(key, []);
      byDate.get(key).push(p);
    }
    get("#matrix").innerHTML = !projects.length
      ? "<p>Crea tu primera publicación para ver el calendario.</p>"
      : `<div class="matrixGrid"><b class="rowName">Proyecto</b>${days.map((d) => `<span class="dayHead ${d === todayKey ? "current" : ""}">${formatDate(d, { weekday: "short" }).slice(0, 2)}<b>${d.slice(-2)}</b></span>`).join("")}
  ${projects
    .map(
      (name, i) =>
        `<b class="rowName" title="${esc(name)}">${esc(name)}</b>` +
        days
          .map((d, j) => {
            const items = byDate.get(name + "|" + d) || [];
            const flag = items.some((p) => issues.get(p.id)?.length);
            return `<button class="deskSlot level${Math.min(3, items.length)}" aria-label="${esc(name)} · ${formatDate(d)} · ${items.length} piezas${flag ? ", con alertas" : ""}" aria-pressed="${cell === d && project === name}" data-day-index="${j}" data-project-index="${i}">${items.length || "＋"}${flag ? "<i></i>" : ""}</button>`;
          })
          .join(""),
    )
    .join("")}</div>`;
  }
  function entry(p, index) {
    const flags = issues.get(p.id) || [];
    return `<button class="deskItem" data-inspect-row="${index}">${label(p)}<span class="flagSet">${flags.map((f) => "<em>" + esc(f) + "</em>").join("") || "Ver →"}</span></button>`;
  }
  let rows = [];
  function day() {
    rows = all
      .filter((p) => p.brand === project && p.date === cell)
      .sort((a, b) => a.time.localeCompare(b.time));
    get("#dayPanel").innerHTML =
      `<div class="deskActions"><b>${esc(project)} · ${formatDate(cell)}</b><button class="primary" id="draftHere">＋ Crear</button></div>${rows.map(entry).join("") || "<p>Este día está libre.</p>"}`;
    get("#dayPanel").scrollIntoView({ block: "nearest" });
  }
  function attention() {
    const items = visible.filter(
      (p) => !filter || issues.get(p.id).includes(filter),
    );
    get("#signals").innerHTML = [["", visible.length], ...counts]
      .map(
        ([key, n]) =>
          `<button aria-pressed="${filter === key}" data-signal="${esc(key)}">${esc(key || "Todas")} · ${n}</button>`,
      )
      .join("");
    get("#attention").innerHTML =
      items.map((p) => entry(p, warningIndexes.get(p.id))).join("") ||
      "<p>No se detectaron alertas en esta selección.</p>";
  }
  function preview() {
    const start = get("#deskStart").value,
      time = get("#deskTime").value,
      gap = Number(get("#deskGap").value),
      workdays = get("#working").checked;
    let summary = "Elige las piezas en el orden deseado.";
    changes = [];
    if (selected.size) {
      try {
        if (start < todayKey || new Date(start + "T" + time) <= new Date())
          throw Error("Elige un inicio futuro.");
        changes = planDates(
          all,
          [...selected],
          { start, time, gap, workdays },
          locked,
        );
        summary = changes.length + " fechas nuevas · Sin publicar en redes";
      } catch (e) {
        summary = e.message;
      }
    }
    const byId = new Map(changes.map((p, i) => [p.id, { p, i }]));
    get("#deskTotal").textContent =
      selected.size + " de " + editable.length + " elegibles";
    get("#chooseAll").textContent = selected.size
      ? "Quitar selección"
      : "Elegir hasta 50";
    get("#deskSummary").textContent = summary;
    get("#applyDates").disabled = !changes.length;
    get("#deskRows").innerHTML =
      editable
        .map((p, i) => {
          const slot = byId.get(p.id);
          return `<label class="deskItem"><input type="checkbox" data-choice="${i}" ${selected.has(p.id) ? "checked" : selected.size >= 50 ? "disabled" : ""}>${label(p)}<b class="newDate">${slot ? "#" + (slot.i + 1) + " → " + when(slot.p) : ""}</b></label>`;
        })
        .join("") ||
      "<p>No hay borradores disponibles. Revisa los filtros o crea una pieza.</p>";
  }
  desk.onchange = (e) => {
    if (busy) return;
    if (tabName === "profile") return profile();
    const i = e.target.dataset.choice;
    if (i !== undefined) {
      const p = editable[i];
      if (e.target.checked) selected.add(p.id);
      else selected.delete(p.id);
    }
    preview();
    if (i !== undefined)
      get('[data-choice="' + i + '"]').focus({ preventScroll: true });
  };
  desk.onclick = async (e) => {
    e.stopPropagation();
    const btn = e.target.closest("button");
    if (!btn || busy) return;
    const a = btn.dataset;
    if ("dismiss" in a) return modal.close();
    if (a.tile !== undefined) return edit(feedRows[a.tile]);
    if (a.page) return switchPage(a.page);
    if (a.span) {
      first = +a.span ? offsetDay(first, +a.span) : todayKey;
      cell = null;
      get("#dayPanel").replaceChildren();
      matrix();
    }
    if (a.dayIndex !== undefined) {
      cell = offsetDay(first, +a.dayIndex);
      project = projects[a.projectIndex];
      for (const b of desk.querySelectorAll(".deskSlot"))
        b.setAttribute("aria-pressed", String(b === btn));
      day();
    }
    if (btn.id === "draftHere") return edit({ brand: project }, cell);
    if (a.inspectRow !== undefined)
      return edit((tabName === "map" ? rows : visible)[a.inspectRow]);
    if ("signal" in a) {
      filter = a.signal;
      attention();
    }
    if (btn.id === "chooseAll") {
      if (selected.size) selected.clear();
      else for (const p of editable.slice(0, 50)) selected.add(p.id);
      preview();
    }
    if (btn.id === "applyDates") {
      preview();
      if (
        !changes.length ||
        !confirm(
          "¿Guardar las fechas mostradas para " +
            changes.length +
            " piezas? Se reemplazarán las fechas anteriores.",
        )
      )
        return;
      busy = true;
      btn.disabled = true;
      try {
        await save(changes);
        modal.close();
      } catch (error) {
        alert(error.message);
        btn.disabled = false;
      } finally {
        busy = false;
      }
    }
    if (btn.id === "toCalendar") {
      try {
        const data = calendarFile(selection),
          link = document.createElement("a");
        link.href = URL.createObjectURL(
          new Blob([data], { type: "text/calendar;charset=utf-8" }),
        );
        link.download = "orbita-" + todayKey + ".ics";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      } catch (error) {
        alert(error.message);
      }
    }
  };
  matrix();
  attention();
  preview();
  switchPage(initial);
  if (!modal.open) modal.showModal();
}
