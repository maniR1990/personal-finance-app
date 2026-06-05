/**
 * Geist via Fontsource — the `geist` npm package only exposes `next/font` entrypoints,
 * not importable .woff2 paths (geist@1.7+).
 */
import "@fontsource/geist-sans/400.css";
import "@fontsource/geist-sans/500.css";
import "@fontsource/geist-sans/600.css";
import "@fontsource/geist-mono/400.css";

const css = `
html {
  --font-geist-sans: "Geist Sans", ui-sans-serif, system-ui, sans-serif;
  --font-geist-mono: "Geist Mono", ui-monospace, monospace;
}
`;

if (typeof document !== "undefined") {
  const el = document.createElement("style");
  el.setAttribute("data-preview-fonts", "geist");
  el.textContent = css;
  document.head.appendChild(el);
}
