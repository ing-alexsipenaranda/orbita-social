export const statuses = [
  "Borrador",
  "Por revisar",
  "Lista",
  "Programada",
  "Publicada",
];
export const formats = ["Post", "Carrusel", "Reel", "Historia"];
export const networks = [
  "Instagram",
  "TikTok",
  "Facebook",
  "LinkedIn",
  "YouTube",
  "Pinterest",
  "Threads",
  "X",
  "Otra",
];
export const dateKey = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function selectPosts(
  posts,
  { brand, query = "", network, state, month, format, tab, sort = 0 },
  today = dateKey(new Date()),
) {
  const group = (p) => (!p.date ? 3 : p.date < today ? 2 : 1);
  return posts
    .filter(
      (p) =>
        (!brand || p.brand === brand) &&
        (!network || p.network === network) &&
        (!state || p.state === state) &&
        (!month || (month === "-" ? !p.date : p.date.startsWith(month))) &&
        (!format || p.format === format) &&
        (!tab || (tab === "Favoritos" ? p.star : p.state === tab)) &&
        normalize([p.title, p.caption, p.brand, p.network].join(" ")).includes(
          normalize(query.trim()),
        ),
    )
    .sort((a, b) => {
      const diff = (a.date + a.time).localeCompare(b.date + b.time);
      if (sort === 3) return a.brand.localeCompare(b.brand);
      if (sort)
        return Number(!a.date) - Number(!b.date) || (sort === 1 ? diff : -diff);
      return group(a) - group(b) || (group(a) === 2 ? -diff : diff);
    });
}
export function validDate(s) {
  return (
    /^\d{4}-\d\d-\d\d$/.test(s) && dateKey(new Date(s + "T12:00:00")) === s
  );
}
export function validate(p) {
  if (
    !p ||
    !["title", "brand", "caption", "time", "date"].every(
      (k) => typeof p[k] === "string",
    ) ||
    !p.title.trim() ||
    !p.brand.trim() ||
    !statuses.includes(p.state) ||
    !formats.includes(p.format) ||
    !networks.includes(p.network)
  )
    throw Error(
      "Revisa el título, el proyecto y los campos de la publicación.",
    );
  if (
    (p.date && !validDate(p.date)) ||
    (p.time && (!p.date || !/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time))) ||
    (p.state === "Programada" && !p.date)
  )
    throw Error("Indica una fecha válida para esa hora o programación.");
  if (
    !Array.isArray(p.files) ||
    p.files.some((f) => !(f instanceof Blob) || !allowed(f.type))
  )
    throw Error("Formato multimedia no compatible.");
  return p;
}
export const allowed = (type) =>
  /^(image\/(png|jpeg|webp|gif)|video\/(mp4|webm|quicktime))$/.test(type);
export function csv(posts) {
  const rows = [
    [
      "Proyecto",
      "Red",
      "Título",
      "Fecha",
      "Hora",
      "Formato",
      "Estado",
      "Texto",
    ],
    ...posts.map((p) => [
      p.brand,
      p.network,
      p.title,
      p.date,
      p.time,
      p.format,
      p.state,
      p.caption,
    ]),
  ];
  return (
    "\ufeff" +
    rows
      .map((r) =>
        r
          .map(
            (v) =>
              '"' +
              (/^\s*[=+@-]/.test(v) ? "'" : "") +
              v.replaceAll('"', '""') +
              '"',
          )
          .join(";"),
      )
      .join("\r\n")
  );
}
export function folderGroups(files) {
  const groups = new Map();
  for (const f of files) {
    const path = f.webkitRelativePath.split("/"),
      name = path.pop();
    if (
      [...path, name].some(
        (n) =>
          n.startsWith(".") ||
          /^(node_modules|_plantillas|_videos|REFERENCIA.*|PORTADA OPCIONAL)$/i.test(
            n,
          ),
      )
    )
      continue;
    if (/^(PUBLICAR|ARCHIVOS PARA SUBIR)$/i.test(path.at(-1))) path.pop();
    const id = path.join("/");
    if (!groups.has(id)) groups.set(id, { id, files: [] });
    let group = groups.get(id);
    if (
      /^(Texto|DESCRIPCION SEO INSTAGRAM|INSTAGRAM CAPTION)\.txt$/i.test(name)
    )
      group.caption = f;
    if (allowed(f.type) && !/^portada[-.]|^reel-cover/i.test(name))
      group.files.push(f);
  }
  return [...groups.values()]
    .filter((g) => g.files.length)
    .map((g) => {
      const parts = g.id.split("/"),
        name = parts.at(-1),
        date = name.slice(0, 10);
      g.files.sort((a, b) =>
        a.name.localeCompare(b.name, "es", { numeric: true }),
      );
      const kind = g.files.some((f) => f.type.startsWith("video"))
        ? "Reel"
        : g.files.length > 1
          ? "Carrusel"
          : "Post";
      return {
        ...g,
        brand: parts[0],
        title: name.replace(/^\d{4}-\d\d-\d\d · [^·]+ · /, "") || name,
        date: validDate(date) ? date : "",
        format: formats.find((k) => name.includes("· " + k + " ·")) || kind,
      };
    });
}

export function weekPlan(items, start) {
  const day = new Date(start + "T12:00:00");
  return Array.from({ length: 7 }, () => {
    const date = dateKey(day);
    const daily = items.filter((item) => item.date === date);
    day.setDate(day.getDate() + 1);
    return {
      date,
      count: daily.length,
      ready: daily.filter((p) =>
        ["Lista", "Programada", "Publicada"].includes(p.state),
      ).length,
    };
  });
}

export function copyDraft(item) {
  const { brand, caption, files, network, format, title } = item;
  return {
    brand,
    caption,
    files: [...files],
    network,
    format,
    title: ("Copia · " + title).slice(0, 150),
    date: "",
    time: "",
    state: "Borrador",
  };
}
