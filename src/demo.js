import { dateKey } from "./model.js";
const examples = [
  [
    "Casa Lino",
    "La pausa también cuenta",
    "Una mañana sin prisa",
    "FFF2D8",
    "EA5A38",
    "3C2420",
  ],
  [
    "Forma Estudio",
    "Diseñar con intención",
    "Forma y función",
    "DCCFFF",
    "3F3182",
    "26204D",
  ],
  [
    "Club Norte",
    "Nos vemos en la cima",
    "Ruta de domingo",
    "CFFC82",
    "155147",
    "103931",
  ],
  [
    "Radio Brisa",
    "La ciudad suena distinto",
    "Sesiones de terraza",
    "FFE2F0",
    "E73981",
    "712242",
  ],
  [
    "Forma Estudio",
    "El poder del espacio",
    "Menos elementos",
    "FFDC6D",
    "292828",
    "272727",
  ],
  [
    "Casa Lino",
    "Un rincón para leer",
    "Luz de la tarde",
    "C9DCEB",
    "4460A2",
    "172849",
  ],
  [
    "Radio Brisa",
    "Voces del barrio",
    "Detrás del micrófono",
    "FFB675",
    "8D3026",
    "49201C",
  ],
  [
    "Club Norte",
    "Cinco minutos más",
    "Guía de caminatas",
    "173D36",
    "A8EA80",
    "FFFFFF",
  ],
  [
    "Casa Lino",
    "Plantas en la ventana",
    "El jardín interior",
    "F1E8D0",
    "4B8063",
    "233F24",
  ],
  [
    "Club Norte",
    "Tu primera carrera",
    "Paso a paso",
    "FF9A79",
    "202331",
    "202331",
  ],
  [
    "Forma Estudio",
    "Una línea infinita",
    "Proceso creativo",
    "282444",
    "CFBCFC",
    "FFFFFF",
  ],
  [
    "Radio Brisa",
    "El ritmo del viernes",
    "En directo",
    "BBE8F4",
    "2146AC",
    "102480",
  ],
];
function illustrate(ctx, i, page, accent, ink) {
  const circle = (x, y, r, fill) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const gradient = (x, y, r, colors) => {
    const g = ctx.createRadialGradient(x - r * 0.34, y - r * 0.46, 0, x, y, r);
    colors.forEach((c, j) => g.addColorStop(j / (colors.length - 1), c));
    return g;
  };
  ctx.save();
  ctx.translate(360, 607);
  ctx.rotate(page * 0.33);
  if (i % 4 === 0) {
    for (let k = 0; k < 14; k++) {
      ctx.rotate(Math.PI / 7);
      const g = ctx.createLinearGradient(0, 10, 0, 265);
      g.addColorStop(0, ink);
      g.addColorStop(0.48, accent);
      g.addColorStop(1, i === 0 ? "#ff985d" : accent);
      ctx.beginPath();
      ctx.ellipse(0, 150, 53, 119, 0, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    }
    circle(0, 0, 92, gradient(0, 0, 92, ["#fff3a3", "#ffc446", "#e96220"]));
  } else if (i % 4 === 1) {
    for (let j = 0; j < 46; j++) {
      ctx.save();
      ctx.rotate(j * 0.069);
      const x = 170 * Math.cos(j * 0.19),
        r = 105 - j * 0.6;
      circle(
        x,
        145,
        r,
        gradient(x, 145, r, [
          "#fff7fb",
          i === 1 ? "#9d79fe" : accent,
          ink,
          "#160c3b",
        ]),
      );
      ctx.restore();
    }
  } else if (i % 4 === 2) {
    circle(55, -75, 160, "#ff8252");
    for (let j = 0; j < 6; j++) {
      ctx.beginPath();
      ctx.moveTo(-440, 460);
      for (let x = -440; x <= 440; x += 4)
        ctx.lineTo(
          x,
          -104 +
            j * 71 +
            68 * Math.sin(x * 0.008 + j * 2) +
            20 * Math.sin(x * 0.019 + j) +
            6 * Math.cos(x * 0.07 + j),
        );
      ctx.lineTo(440, 460);
      ctx.closePath();
      ctx.fillStyle = [
        "#75996b",
        "#416f54",
        "#215749",
        "#103d38",
        "#102c2c",
        "#0a2122",
      ][j];
      ctx.fill();
    }
  } else {
    circle(0, 0, 262, "#211532");
    for (let j = 110; j < 260; j += 5) {
      ctx.beginPath();
      ctx.arc(0, 0, j, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffffff25";
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    for (let j = 0; j < 2; j++) {
      ctx.rotate(Math.PI);
      for (let k = 0; k < 68; k++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 261, k * 0.013 - 0.5, k * 0.013 - 0.484);
        ctx.fillStyle =
          "rgba(215,187,255," + 0.52 * Math.sin((k / 68) * Math.PI) ** 3 + ")";
        ctx.fill();
      }
    }
    circle(0, 0, 105, accent);
    circle(0, 0, 16, "#fff4cc");
    ctx.fillStyle = "#fff";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("BRISA", -34, -39);
  }
  ctx.restore();
}

export async function demoPosts() {
  return Promise.all(
    examples.map(async ([brand, title, subtitle, bg, accent, ink], i) => {
      const files = [];
      for (let page = 0; page < (i % 3 === 1 ? 3 : 1); page++) {
        let c = document.createElement("canvas");
        c.width = 720;
        c.height = 900;
        let ctx = c.getContext("2d");
        ctx.fillStyle = "#" + bg;
        ctx.fillRect(0, 0, 720, 900);
        ctx.fillStyle = "#" + ink;
        ctx.font = "bold 23px sans-serif";
        ctx.fillText(brand.toUpperCase(), 46, 134);
        ctx.fillText("0" + (page + 1) + " / " + (i + 1), 570, 134);
        ctx.font = "bold 67px sans-serif";
        let lines = [""];
        for (let word of [title, subtitle, "Guarda esta idea"][page].split(
          " ",
        )) {
          if (ctx.measureText(lines.at(-1) + word).width > 615) lines.push("");
          lines[lines.length - 1] += word + " ";
        }
        lines.forEach((t, j) => ctx.fillText(t, 44, 218 + j * 72));
        illustrate(ctx, i, page, "#" + accent, "#" + ink);
        files.push(
          await new Promise((resolve) => c.toBlob(resolve, "image/png")),
        );
      }
      const d = new Date();
      d.setDate(d.getDate() + (i < 8 ? i : i - 12));
      return {
        id: "example-" + i,
        brand,
        title,
        files,
        caption:
          subtitle +
          ".\n\nPublicación de ejemplo para explorar Órbita. Edita este texto o cambia su fecha.",
        date: dateKey(d),
        time: "1" + (i % 9) + ":00",
        network: ["Instagram", "LinkedIn", "Instagram", "Facebook"][i % 4],
        state: ["Lista", "Por revisar", "Borrador", "Programada", "Publicada"][
          i % 5
        ],
        format:
          files.length > 1 ? "Carrusel" : i % 4 === 3 ? "Historia" : "Post",
        star: i === 1,
      };
    }),
  );
}
