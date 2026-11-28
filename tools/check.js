// Kontrola stránky: vyhodnotí datový blok a model a vypíše pořadí.
// Použití: node tools/check.js [index.html] [real|pes|opt]
const fs = require("fs");
const path = require("path");
const file = process.argv[2] || path.join(__dirname, "..", "index.html");
const scen = process.argv[3] || "real";
const html = fs.readFileSync(file, "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (scripts.length < 2) { console.error("CHYBA: v souboru chybí datový blok nebo model"); process.exit(1); }
const ctx = {};
new Function("ctx", scripts[0] + "\n" + scripts[1].replace(/if \(typeof module[^\n]*/, "") +
  "\nctx.DATA = DATA; ctx.standings = standings; ctx.START = START; ctx.DEADLINE_DAY = DEADLINE_DAY;")(ctx);
const { DATA, standings, START } = ctx;
const rows = standings(scen, DATA.meta.week);
if (rows.length !== DATA.contestants.length) { console.error("CHYBA: počet řádků nesedí"); process.exit(1); }
const ids = new Set();
for (const c of DATA.contestants) {
  if (ids.has(c.id)) { console.error("CHYBA: duplicitní id " + c.id); process.exit(1); }
  ids.add(c.id);
  for (const k of ["group", "plan", "sale", "build", "next", "work"]) if (c[k] == null) { console.error(`CHYBA: ${c.id} nemá ${k}`); process.exit(1); }
}
const d = n => n == null ? "—" : new Date(START.getTime() + n * 864e5).toISOString().slice(0, 10);
console.log(`Týden ${DATA.meta.week}, aktualizace ${DATA.meta.updated}, scénář ${scen}, jezdců ${rows.length}`);
rows.forEach(({ c, r }, i) => console.log(
  String(c.status === "retired" ? "–" : i + 1).padStart(2), ("#" + c.bib).padEnd(4), c.group, c.name.padEnd(22),
  "100k:", d(r.hitDay), r.hit ? "✓" : " ", " k 30. 6.:", Math.round(r.atDeadline).toLocaleString("cs-CZ"), "Kč"));
console.log("OK");
