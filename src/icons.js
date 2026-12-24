const paths = [
  "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  "M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4",
  "M4 5h16M4 12h16M4 19h16",
  "M5 3h14v18l-7-5-7 5z",
  "M3 4h18v16H3z M3 9h18M9 4l3 5 M15 4l3 5 M10 12l5 2.5-5 2.5z",
  "M7 3h14v14H7zM3 7v14h14",
  "M3 3h18v18H3z M3 17l6-6 4 4 3-3 5 5 M15 7h1v1h-1z",
  "M21 12a9 9 0 1 1-9-9 M16 3v6 M13 6h6",
  "M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  "M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6",
  "M4 4l16 16M20 4 4 20",
  "M2 8V5h7l3 3h10v12H2z",
  "M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20M12 11v6 M12 7v.5",
  "M4 13l5 5L20 6",
];
export const icon = (n, fill = false) =>
  '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="' +
  (fill ? "currentColor" : "none") +
  '"><path d="' +
  paths[n] +
  '"/></svg>';
