// Corre en cada deploy (Netlify: netlify.toml, Vercel: vercel.json).
// 1) Publica version.json en la raíz del sitio. 2) Graba la misma versión dentro de index.html,
// para que cada pestaña sepa con qué versión arrancó.
// Modifica index.html, así que en local solo corre si se le pasa una carpeta: node scripts/generar-version.js <carpeta>
const fs = require("fs");
const path = require("path");

const env = process.env;
const carpeta = process.argv[2];
if (!carpeta && !env.NETLIFY && !env.VERCEL) {
  console.error("Fuera de Netlify/Vercel indica una carpeta de destino (no se modifica el repositorio).");
  process.exit(1);
}
const raiz = carpeta ? path.resolve(carpeta) : path.join(__dirname, "..");
const fecha = new Date().toISOString();
const commit = env.COMMIT_REF || env.VERCEL_GIT_COMMIT_SHA || "";
const version = commit ? commit.slice(0, 12) : fecha;

const MARCA = 'name="app-version" content="__APP_VERSION__"';
const index = path.join(raiz, "index.html");
const html = fs.readFileSync(index, "utf8");
if (html.split(MARCA).length !== 2) {
  console.error("index.html debe tener exactamente una etiqueta " + MARCA);
  process.exit(1);
}
fs.writeFileSync(index, html.replace(MARCA, `name="app-version" content="${version}"`));
fs.writeFileSync(path.join(raiz, "version.json"), JSON.stringify({ version, fecha }) + "\n");
console.log("Versión publicada:", version);
