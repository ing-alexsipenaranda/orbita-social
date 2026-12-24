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
        ctx.translate(360, 608);
        ctx.rotate(page * 0.42);
        ctx.fillStyle = ctx.strokeStyle = "#" + accent;
        for (let k = 0; k < 24; k++) {
          ctx.beginPath();
          switch (i % 4) {
            case 0:
              ctx.rotate(Math.PI / 12);
              ctx.ellipse(0, 141, 29, 129, 0, 0, Math.PI * 2);
              ctx.fill();
              break;
            case 1:
              ctx.rotate(0.11);
              ctx.lineWidth = 5;
              ctx.strokeRect(-185, -185, 370, 370);
              break;
            case 2:
              ctx.lineWidth = 10;
              ctx.moveTo(-375, 190 - 12 * k);
              ctx.lineTo(-100, -24 - 12 * k);
              ctx.lineTo(80, 130 - 12 * k);
              ctx.lineTo(370, -98 - 12 * k);
              ctx.stroke();
              break;
            case 3:
              ctx.lineWidth = 7;
              ctx.arc(Math.sin(k / 4) * 65, 0, 12 + k * 10, 0, Math.PI * 2);
              ctx.stroke();
          }
        }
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
