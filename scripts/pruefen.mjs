// Prüft die Seiten vor dem Veröffentlichen. Ohne Abhängigkeiten: node scripts/pruefen.mjs
//
// - jede HTML-Seite hat <meta name="robots" content="noindex, nofollow"> im <head>
// - jede Seite verlinkt Impressum und Datenschutz, jede Animation die Übersicht
// - die Übersicht verlinkt jede Animation
// - keine Adressen fremder Server (nur die erlaubten Links unten)
// - nichts wird auf dem Gerät gespeichert (sonst muss der Datenschutzhinweis angepasst werden)
// - robots.txt lässt Suchmaschinen zu und sperrt KI-Trainings-Crawler aus

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const IMPRESSUM = 'https://svscoding.de/impressum/';
const DATENSCHUTZ = 'https://svscoding.de/datenschutz/';
const ERLAUBTE_ADRESSEN = new Set([IMPRESSUM, DATENSCHUTZ, 'http://www.w3.org/2000/svg']);
const SPEICHER = /\b(localStorage|sessionStorage|indexedDB|document\.cookie|caches\.open|serviceWorker)\b/;

const fehler = [];
const melde = (datei, text) => fehler.push(`${datei}: ${text}`);

const animationen = readdirSync('.', { withFileTypes: true })
  .filter((e) => e.isDirectory() && !/^[._]/.test(e.name) && existsSync(join(e.name, 'index.html')))
  .map((e) => e.name)
  .sort();

if (animationen.length === 0) melde('.', 'keine Animation gefunden');

const seiten = ['index.html', ...animationen.map((a) => join(a, 'index.html'))];

for (const datei of seiten) {
  const html = readFileSync(datei, 'utf8');
  const kopf = html.split(/<\/head>/i)[0];

  if (!/<meta\s+name="robots"\s+content="noindex, nofollow"\s*\/?>/i.test(kopf)) {
    melde(datei, 'noindex fehlt im <head>');
  }
  if (!html.includes(`href="${IMPRESSUM}"`)) melde(datei, 'Link zum Impressum fehlt');
  if (!html.includes(`href="${DATENSCHUTZ}"`)) melde(datei, 'Link zum Datenschutzhinweis fehlt');
  if (datei !== 'index.html' && !html.includes('href="../"')) melde(datei, 'Link zur Übersicht fehlt');

  for (const adresse of html.match(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'<>)]*/gi) ?? []) {
    if (!ERLAUBTE_ADRESSEN.has(adresse)) melde(datei, `Adresse eines fremden Servers: ${adresse}`);
  }

  const speicher = html.match(SPEICHER);
  if (speicher) {
    melde(datei, `nutzt ${speicher[1]}: Eintrag „datenschutz“ in projekte.json (Repo startseite) anpassen`);
  }
}

const uebersicht = readFileSync('index.html', 'utf8');
for (const a of animationen) {
  if (!uebersicht.includes(`href="${a}/"`)) melde('index.html', `Link auf ${a}/ fehlt`);
}

// robots.txt: Gruppen aus User-agent-Zeilen und den Regeln danach
if (!existsSync('robots.txt')) {
  melde('robots.txt', 'fehlt');
} else {
  const gruppen = [];
  let aktuell = null;
  for (const roh of readFileSync('robots.txt', 'utf8').split(/\r?\n/)) {
    const zeile = roh.replace(/#.*/, '').trim();
    const m = zeile.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const [, feld, wert] = m;
    if (feld.toLowerCase() === 'user-agent') {
      if (!aktuell || aktuell.regeln.length > 0) gruppen.push((aktuell = { agents: [], regeln: [] }));
      aktuell.agents.push(wert);
    } else if (aktuell) {
      aktuell.regeln.push(`${feld.toLowerCase()}:${wert}`);
    }
  }
  const alle = gruppen.find((g) => g.agents.includes('*'));
  if (!alle || alle.regeln.includes('disallow:/') || !alle.regeln.includes('allow:/')) {
    melde('robots.txt', 'Suchmaschinen müssen abrufen dürfen (User-agent: * / Allow: /), sonst sehen sie das noindex nicht');
  }
  for (const bot of ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended']) {
    const g = gruppen.find((x) => x.agents.includes(bot));
    if (!g || !g.regeln.includes('disallow:/')) melde('robots.txt', `${bot} ist nicht ausgesperrt`);
  }
}

if (fehler.length > 0) {
  console.error(`${fehler.length} Fehler:\n- ${fehler.join('\n- ')}`);
  process.exit(1);
}
console.log(`OK: ${seiten.length} Seiten (${animationen.join(', ')}) und robots.txt geprüft.`);
