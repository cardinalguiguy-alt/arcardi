#!/usr/bin/env node
/* tournee.mjs — LA TOURNÉE : LE JEU VISITÉ, PHOTOGRAPHIÉ ET MESURÉ EN UNE COMMANDE (2026-12-25).

   Pourquoi : les 24 et 25 décembre, Guillaume a trouvé lui-même huit défauts après livraison (la grue coupée au dézoom, l'église coupée
   depuis le train, l'entrée par l'aile, les saccades au zoom large…). Aucun banc ne les cherchait, et on regardait le jeu image par image,
   au seul cran où l'on se trouvait. La tournée passe partout, à trois crans, franchit les portes et compte les images sautées.

     node tools/tournee.mjs                       tout : 163 photos, 4 portes, 12 mesures ; 6 minutes (M4, économie d'énergie), donc en arrière-plan
     node tools/tournee.mjs townPool townBains    seulement ces lieux : un peu plus d'une minute pour cinq lieux
     node tools/tournee.mjs ville | interieurs | ferme | portes | fluidite     un groupe
     node tools/tournee.mjs --liste               les lieux connus
     --pour <nom>       où ranger le résultat (défaut « dernier ») : tools/out/tournee/<nom>/, jamais suivi par git
     --contre <nom>     comparer à une tournée gardée : planche des écarts, avant | après
     --jour             les trois crans de jour, sans nuit, pluie ni neige
     --serveurs         laisser les serveurs ouverts (pour en relancer une tout de suite)

   L'usage d'une livraison : `--pour avant` AVANT de toucher au code, puis `--contre avant` à la fin (docs/METHODE.md).

   CE QU'ELLE REND : `planche-NN.png` (deux lieux par planche, à lire comme des images), `portes.png`, `ecarts-NN.png`, `rapport.json`, et
   `index.html` pour regarder à l'œil. Le texte affiché ne dit que ce qui cloche.
   CE QU'ELLE NE VOIT PAS : l'ombre des nuages (éteinte sur les photos, voir `FREIN`), le son, un vrai iPad, Safari, deux joueurs, et si c'est BEAU : elle montre, c'est l'œil qui juge.

   ⚠️ LES LIEUX NE SONT PAS LISTÉS ICI : ils se lisent dans `DEV_TELEPORTS` (fermeConstants.js). Un lieu neuf entre dans la tournée le jour
   où il a son arrêt de téléport. `SCENES`, plus bas, ne porte que ce qu'un téléport ne sait pas montrer (le train, la piscine en chantier).
   ⚠️ PLUSIEURS CHROME À LA FOIS POUR LES PHOTOS ET LES PORTES (chacun sa partie, dans son salon), UN SEUL POUR LA FLUIDITÉ : un temps mesuré
   pendant que trois autres parties tournent ne veut rien dire. Le nombre suit la mémoire de la machine (`OUVRIERS`).
   ⚠️ UN SEUL SERVEUR NEXT À LA FOIS (3000 et 3100 partagent `.next`) : si le 3000 est ouvert, elle refuse de partir.
   ⚠️ Elle joue sur le Supabase factice (`fake-supabase.mjs`) : aucun message du quota, aucune sauvegarde touchée. */
import { execSync, spawn } from "child_process";
import fs from "fs";
import net from "net";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import { loadFerme } from "./lib-canvas.mjs";

const jpeg = createRequire(import.meta.url)("jpeg-js");
const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SORTIE = path.join(RACINE, "tools", "out", "tournee");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 3100, RELAIS = 54321, W = 1440, H = 900;
const dodo = (ms) => new Promise((r) => setTimeout(r, ms));

/* ── Les ambiances. La météo commandée MONTE (meteo.js § 5) : on la commande quatre heures de jeu avant l'heure de la photo. ── */
const AMBIANCES = {
  jour: { heure: 13, saison: "☀️ Été", meteo: "☀️ Beau", neige: "∅ Pas de neige" },
  nuit: { heure: 22.5, saison: "☀️ Été", meteo: "☀️ Beau", neige: "∅ Pas de neige" },
  pluie: { heure: 15, saison: "🍂 Automne", meteo: "🌧️ Pluie", neige: "∅ Pas de neige" },
  neige: { heure: 11, saison: "❄️ Hiver", meteo: "☀️ Beau", neige: "❄️ 12 cm" },
};
/* En ville le jeu plafonne le zoom : y demander le cran 3 rendrait deux fois la même photo. */
const crans = (zone) => (zone === "town" ? [1, 2, 3].filter((n) => n <= C.TOWN_ZOOM_NEAR) : [1, 2, 3]);
/* Un Chrome avec le jeu ouvert prend environ 1 Go. Trois au plus : à quatre, sur un M4 en économie d'énergie, tout ralentissait, la tournée comprise. */
const OUVRIERS = Math.max(1, Math.min(3, Math.floor(os.totalmem() / 4e9), Math.floor(os.cpus().length / 2) - 1));
const DEDANS = new Set(["court", "bains", "nef", "home"]);
/* Ce qu'un arrêt de téléport ne montre pas. `avant` et `apres` sont joués dans la page ; `attente` : ms avant la photo. */
const SCENES = [
  { key: "trainAller", nom: "Le train, vers la ville", zone: null, attente: 5000,
    avant: `window.__hook(306).current = { active: true, t0: performance.now(), toEvil: false, swapped: false, dest: "train", toTown: true };`, apres: `for (let i = 0; i < 90 && window.__zone().zone !== "town"; i++) { if (i > 4) await window.__key("KeyE", 60); await window.__sleep(500); }` },
  { key: "piscineChantier", nom: "La piscine en chantier", zone: "town", lieu: "townPool", avant: `await window.__btnDebut("3. ");`, apres: `await window.__btn("Selon le dossier signé");` },
  { key: "piscineOuverte", nom: "La piscine ouverte", zone: "town", lieu: "townPool", avant: `await window.__btnDebut("6. ");`, apres: `await window.__btn("Selon le dossier signé");` },
  { key: "maison", nom: "Chez soi, meublé", zone: "home", avant: `await window.__home(window.__homeMeubles);`, apres: `window.__hook(306).current = { active: true, t0: performance.now(), toEvil: false, swapped: false, dest: "townFromHome" };` },
];
/* Les portes : le vrai chemin du joueur (marcher vers la porte, E), pas le téléport. */
const PORTES = [
  { nom: "Tribunal", lieu: "townCourt", dedans: "court" },
  { nom: "Mairie", lieu: "townHall", dedans: "court" },
  { nom: "Cathédrale", lieu: "townChurch", dedans: "nef", sortie: "ArrowLeft" },   // on y entre par la façade ouest : dedans, la porte est à gauche
  { nom: "Piscine", lieu: "townPool", dedans: "bains", avant: `await window.__btnDebut("6. ");`, apres: `await window.__btn("Selon le dossier signé");` },
];
const FLUIDITE = [{ nom: "Ferme", lieu: "farm" }, { nom: "Ville, la place", lieu: "townPlaza" }];
const SAUTE_ALERTE = 0.03;   // au-delà de 3 % d'images sautées, c'est signalé

/* ── Arguments ── */
const args = process.argv.slice(2), opt = { pour: "dernier", contre: null, jour: false, serveurs: false, liste: false }, demandes = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--pour" || a === "--contre") { const v = args[++i]; if (!v || !/^[\w-]+$/.test(v)) mourir(`${a} attend un nom simple (lettres, chiffres, tirets).`); opt[a.slice(2)] = v; }
  else if (["--jour", "--serveurs", "--liste"].includes(a)) opt[a.slice(2)] = true;
  else if (a.startsWith("--")) mourir(`option inconnue : ${a}`);
  else demandes.push(a);
}
if (opt.contre && opt.contre === opt.pour) mourir("--pour et --contre désignent le même dossier : la tournée effacerait ce à quoi elle se compare.");
function mourir(m) { console.error("TOURNÉE — " + m); process.exit(2); }

/* ── Quoi visiter ── */
const { fermeConstants: C } = await loadFerme(RACINE, ["fermeConstants"]);
const lieux = [
  ...C.DEV_TELEPORTS.filter((d) => d.zone !== "evil").map((d) => ({ key: d.key, nom: d.key, zone: d.zone, lieu: d.key })),
  ...SCENES.map((s) => ({ ...s, scene: true })),
];
if (opt.liste) { for (const l of lieux) console.log(`${l.key.padEnd(18)} ${l.zone || "—"}${l.scene ? "  (scène) " + l.nom : ""}`); console.log("groupes : ferme  ville  interieurs  portes  fluidite"); process.exit(0); }
const groupe = { ferme: (l) => l.zone === "farm", ville: (l) => l.zone === "town" || l.zone === null, interieurs: (l) => DEDANS.has(l.zone) };
const tout = !demandes.length, choisis = new Set();
let fairePortes = tout, faireFluidite = tout;
for (const d of demandes) {
  if (d === "portes") fairePortes = true;
  else if (d === "fluidite") faireFluidite = true;
  else if (groupe[d]) lieux.filter(groupe[d]).forEach((l) => choisis.add(l.key));
  else if (lieux.some((l) => l.key === d)) choisis.add(d);
  else mourir(`lieu inconnu : « ${d} » (voir --liste)`);
}
const visites = lieux.filter((l) => tout || choisis.has(l.key));

/* ── Serveurs ── */
const lances = [];
const ouvert = (port) => new Promise((r) => { const s = net.connect({ port, host: "127.0.0.1" }); s.once("connect", () => { s.destroy(); r(true); }); s.once("error", () => r(false)); });
function lancer(cmd, a, env = {}) { const p = spawn(cmd, a, { cwd: RACINE, env: { ...process.env, ...env }, stdio: "ignore", detached: true }); lances.push(p); return p; }
async function serveurs() {
  if (await ouvert(3000)) mourir("un serveur est déjà ouvert sur le port 3000. Un seul Next à la fois : ferme-le, puis relance.");
  if (!(await ouvert(RELAIS))) lancer("node", ["tools/fake-supabase.mjs"]);
  if (!(await ouvert(PORT))) lancer("npx", ["next", "dev", "-p", String(PORT)], { NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${RELAIS}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: "local-test" });
  for (let i = 0; i < 180; i++) { try { const r = await fetch(`http://localhost:${PORT}/audit-tmp`); if (r.ok) return; if (r.status === 404) mourir("la page /audit-tmp répond 404 : le serveur du port 3100 est en mode production."); } catch (e) { /* pas encore prêt */ } await dodo(1000); }
  mourir("le serveur de développement ne répond pas au bout de trois minutes.");
}

/* ── Chrome sans fenêtre, piloté par CDP. Port libre et dossier jetable : aucune collision avec `cdp.mjs` (9333) ni avec le Chrome de Guillaume. ── */
const chromes = [];
async function ouvrirChrome() {
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), "tournee-"));
  const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profil}`, `--window-size=${W},${H}`, "--mute-audio", "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
  chromes.push({ chrome, profil });
  const f = path.join(profil, "DevToolsActivePort");
  for (let i = 0; i < 100 && !fs.existsSync(f); i++) await dodo(100);
  if (!fs.existsSync(f)) mourir("Chrome ne s'ouvre pas.");
  await dodo(200);
  return (chromes.find((x) => x.profil === profil).port = +fs.readFileSync(f, "utf8").split("\n")[0]);
}
class Page {
  static async ouvrir(port, url = "about:blank") {
    const cible = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, { method: "PUT" })).json();
    const p = new Page(); p.port = port; p.n = 0; p.attente = new Map(); p.erreurs = []; p.reseau = new Map(); p.ws = new WebSocket(cible.webSocketDebuggerUrl);
    await new Promise((r, x) => { p.ws.addEventListener("open", r, { once: true }); p.ws.addEventListener("error", x, { once: true }); });
    p.ws.addEventListener("message", (ev) => p.recu(JSON.parse(ev.data)));
    p.ws.addEventListener("close", () => { for (const a of p.attente.values()) a({ ferme: true, result: {} }); p.attente.clear(); });   // un onglet qu'on ferme ne répond pas toujours : personne ne l'attend
    for (const d of ["Page", "Runtime", "Network", "Log"]) await p.envoi(d + ".enable");
    await p.envoi("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    return p;
  }
  recu(m) {
    if (m.id) { const a = this.attente.get(m.id); if (a) { this.attente.delete(m.id); a(m); } return; }
    const q = m.params;
    if (m.method === "Runtime.exceptionThrown") { const d = q.exceptionDetails; this.note("exception", (d.exception && d.exception.description || d.text || "").split("\n").slice(0, 2).join(" ")); }
    else if (m.method === "Runtime.consoleAPICalled" && q.type === "error") this.note("console", q.args.map((a) => a.value || a.description || "").join(" ").slice(0, 220));
    else if (m.method === "Network.requestWillBeSent") this.reseau.set(q.requestId, q.request.url);
    else if (m.method === "Network.responseReceived" && q.response.status >= 400) this.note("fichier manquant", `${q.response.status} ${q.response.url}`);
    else if (m.method === "Network.loadingFailed" && !q.canceled) this.note("fichier manquant", `${q.errorText} ${this.reseau.get(q.requestId) || ""}`);
  }
  note(genre, texte) { const e = this.erreurs.find((x) => x.genre === genre && x.texte === texte); if (e) e.fois++; else this.erreurs.push({ genre, texte, fois: 1, ou: this.ou || "chargement" }); }
  /* ⚠️ TOUTE ATTENTE A UNE FIN : au premier essai, un onglet fermé sans répondre a laissé la tournée muette dix minutes, travail terminé. */
  envoi(method, params = {}, max = 90000) {
    return new Promise((r, x) => { const i = ++this.n, t = setTimeout(() => { this.attente.delete(i); x(new Error(`Chrome ne répond plus (${method}, ${this.ou || "chargement"})`)); }, max); this.attente.set(i, (m) => { clearTimeout(t); r(m); }); this.ws.send(JSON.stringify({ id: i, method, params })); });
  }
  fermer() { try { this.ws.send(JSON.stringify({ id: ++this.n, method: "Page.close" })); } catch (e) { /* déjà fermé */ } }
  async js(corps) {
    const r = await this.envoi("Runtime.evaluate", { expression: `(async () => { ${corps} })()`, awaitPromise: true, returnByValue: true });
    if (r.error || r.result.exceptionDetails) throw new Error("dans la page : " + JSON.stringify(r.error || r.result.exceptionDetails.exception.description).slice(0, 400));
    return r.result.result.value;
  }
  async touche(code, ms) { const key = { ArrowUp: "ArrowUp", ArrowDown: "ArrowDown", ArrowLeft: "ArrowLeft", ArrowRight: "ArrowRight", KeyE: "e", Equal: "=", Minus: "-" }[code]; await this.envoi("Input.dispatchKeyEvent", { type: "keyDown", code, key }); await dodo(ms); await this.envoi("Input.dispatchKeyEvent", { type: "keyUp", code, key }); }
  async photo(fichier, png) { const r = await this.envoi("Page.captureScreenshot", png ? { format: "png" } : { format: "jpeg", quality: 88 }); fs.writeFileSync(fichier, Buffer.from(r.result.data, "base64")); }
  /* Le moins possible, pas plus : le cran 1 s'atteint par la vraie touche, celle du joueur (la cathédrale et la piscine ont chacune leur zoom). */
  async cran(n) { const z = this.zone === "farm" || this.zone === "town" ? "dehors" : null; if (!z || this.cz !== z) this.c = null; this.cz = z; if (this.c == null || n < this.c) { for (let i = 0; i < 5; i++) { await this.touche("Minus", 20); await dodo(150); } this.c = 1; } while (this.c < n) { await this.touche("Equal", 20); await dodo(150); this.c++; } }
}

/* Posé avant tout script de la page. Le hasard est semé : la même ferme à chaque tournée, donc des photos comparables. */
const AVANT_TOUT = `(() => { let s = 20261225; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { localStorage.setItem("arcardi_lang", "fr"); } catch (e) {} })();`;
/* Pour les photos, le jeu tourne à vingt images par seconde : à soixante, trois parties saturaient la machine pour rien. La fluidité, elle, se mesure sans ce frein. */
/* Les nuages s'éteignent aussi, par l'interrupteur du jeu : leur ombre ne tombe jamais au même endroit, et 40 % d'un pré intact comptait comme « changé ». */
const FREIN = `(() => { try { localStorage.setItem("ferme_ajouts_2111", JSON.stringify({ clouds: false })); } catch (e) {} const nr = window.requestAnimationFrame.bind(window); const nc = window.cancelAnimationFrame.bind(window), M = new Map(); let k = 0;
  window.requestAnimationFrame = (cb) => { const i = ++k, o = {}; M.set(i, o); o.t = setTimeout(() => { o.r = nr((t) => { M.delete(i); cb(t); }); }, 34); return i; };
  window.cancelAnimationFrame = (i) => { const o = M.get(i); if (!o) return; clearTimeout(o.t); if (o.r) nc(o.r); M.delete(i); }; })();`;   // l'annulation doit marcher : neutralisée, chaque effet React remonté laisse sa boucle tourner
const AIDES = `
  window.__btnDebut = async (debut) => { await window.__devMenu(true); const b = [...document.querySelectorAll(".ferme-dev-btn")].find((x) => x.textContent.trim().startsWith(debut)); if (b) b.click(); await window.__sleep(300); await window.__devMenu(false); return !!b; };
  window.__zone = () => { const m = window.__hook(307).current; return m ? { zone: m.zone || "farm", x: m.x, y: m.y } : null; };
  window.__pose = async () => { for (let i = 0; i < 120; i++) { if (!window.__hook(306).current.active) return true; await window.__sleep(100); } return false; };
  const st = document.createElement("style"); st.textContent = ".ferme-toasts,.ferme-toast,.ferme-quests,.ferme-chatlog{visibility:hidden!important}"; document.head.appendChild(st);`;

async function entrer(port, frein) {
  const p = await Page.ouvrir(port);
  await p.envoi("Page.addScriptToEvaluateOnNewDocument", { source: AVANT_TOUT + (frein ? FREIN : "") });
  await p.envoi("Network.setExtraHTTPHeaders", { headers: { "Accept-Encoding": "identity" } });   // `next dev` compressait 56 Mo de script par Chrome, l'un après l'autre : 1,4 s chacun, pour rien en local
  await p.envoi("Page.navigate", { url: `http://localhost:${PORT}/audit-tmp?raf=real&room=tournee-${Date.now()}-${port}` });
  for (let i = 0; i < 400; i++) { await dodo(150); if (await p.js("return !!window.__ensureJoined;").catch(() => false)) break; }
  if (!(await p.js("return await window.__ensureJoined();"))) mourir("le jeu ne s'ouvre pas dans la page de test.");
  await p.js(AIDES);
  await dodo(1500);
  return p;
}
async function ambiance(p, nom) {
  const a = AMBIANCES[nom], rate = [];
  p.ou = "ambiance " + nom;
  await p.js(`window.__setHour(${Math.max(6.5, a.heure - 4)});`);
  for (const b of [a.saison, a.meteo, a.neige]) if (!(await p.js(`return await window.__btn(${JSON.stringify(b)});`))) rate.push(b);
  if (rate.length) mourir(`le menu dev n'a plus le bouton ${rate.map((x) => `« ${x} »`).join(", ")} : mettre AMBIANCES à jour dans tools/tournee.mjs.`);
  p.amb = nom;
}
const heure = (p) => p.js(`window.__setHour(${AMBIANCES[p.amb].heure});`);
async function aller(p, l) {
  p.ou = l.key;
  if (l.lieu) { await p.js(`window.__tp(${JSON.stringify(l.lieu)}); await window.__sleep(150); return await window.__pose();`); }
  if (l.avant) await p.js(l.avant);
  if (l.scene && !l.lieu) await p.js("await window.__sleep(150); return await window.__pose();");
  const ici = await p.js("return window.__zone();"); p.zone = ici.zone; return ici;
}

/* ── 1. Les photos ── */
const alertes = [], photos = [];
async function photographier(p, dossier, { amb, liste }) {
  if (p.amb !== amb) await ambiance(p, amb);
  for (const l of liste) {
    const ici = await aller(p, l); let derniere = null;
    await heure(p);
    // Deux arrêts différents au même endroit : l'un des deux n'a pas mené où il dit (vu à l'écriture : un train encore en route avait repris la main).
    const la = `${amb} ${ici.zone} ${Math.round(ici.x)},${Math.round(ici.y)}`, deja = vus.get(la);
    if (deja && deja.lieu !== (l.lieu || l.key)) alertes.push(`${l.key} (${amb}) : on est exactement au même endroit que « ${deja.key} »`); else vus.set(la, { key: l.key, lieu: l.lieu || l.key });
    if (l.zone && ici.zone !== l.zone) alertes.push(`${l.key} (${amb}) : on attendait la zone « ${l.zone} », on est dans « ${ici.zone} »`);
    for (const [i, cran] of (amb === "jour" ? crans(ici.zone) : [2]).entries()) {
      await p.cran(cran);
      await dodo(i ? 350 : l.attente || 600);
      const f = `${l.key}-${amb}-${cran}.jpg`, { mini, brut, lent } = await stable(p);
      // Un lieu qui plafonne son zoom (le hall de la piscine) rend deux fois la même vue : une seule suffit.
      if (i && ecart(derniere, mini) < 0.015) continue;
      derniere = mini;
      await p.photo(path.join(dossier, f)); fs.writeFileSync(path.join(dossier, f + ".mini"), brut);
      if (lent && l.zone !== null) alertes.push(`${l.key} (${amb}, cran ${cran}) : l'image change encore au bout de ${lent} s (décor qui n'en finit pas de se peindre ?)`);
      const v = vide(mini); if (v) alertes.push(`${l.key} (${amb}, cran ${cran}) : ${v}`);
      photos.push({ lieu: l.key, nom: l.nom, amb, cran, f });
    }
    if (l.apres) await p.js(l.apres + " await window.__sleep(150); return await window.__pose();");
  }
}
/* Le travail en lots d'une seule ambiance (en changer coûte quatre secondes) ; chaque Chrome prend le suivant, de préférence dans la sienne. */
function lots() {
  const file = [], TAILLE = { jour: 6, nuit: 9, pluie: 9, neige: 9 };
  for (const amb of opt.jour ? ["jour"] : ["jour", "nuit", "pluie", "neige"]) {
    const l = visites.filter((v) => !((amb === "pluie" || amb === "neige") && (DEDANS.has(v.zone) || v.zone === null)));
    for (let i = 0; i < l.length; i += TAILLE[amb]) file.push({ amb, liste: l.slice(i, i + TAILLE[amb]) });
  }
  if (fairePortes) for (const [i, d] of PORTES.entries()) file.push({ amb: "jour", porte: d, i });
  return file;
}
async function ouvrier(dossier, file) {
  const p = await entrer(await ouvrirChrome(), true);
  while (file.length) {
    const i = Math.max(0, file.findIndex((x) => x.amb === p.amb)), [lot] = file.splice(i, 1);
    if (lot.porte) await franchir(p, dossier, lot); else await photographier(p, dossier, lot);
  }
  return p;
}
const vus = new Map();
const lire = (o) => jpeg.decode(o, { useTArray: true });
/* La vignette (un quart) sert à tout ce qui se compare : seize fois moins de points à décoder, pour le même verdict. Gardée à côté de la photo (`.mini`). */
async function vignette(p) { const r = await p.envoi("Page.captureScreenshot", { format: "jpeg", quality: 90, clip: { x: 0, y: 0, width: W, height: H, scale: 0.25 } }); return Buffer.from(r.result.data, "base64"); }
/* Le jeu peint par tranches (sol, neige, pluie) : on photographie quand deux vues à 300 ms d'écart se ressemblent. ⚠️ Seuil haut (45) : à 14, l'ombre d'un nuage
   qui passe comptait pour un décor inachevé, et chaque photo attendait sept secondes. ⚠️ Vingt secondes au plus : le jeu prépare la neige à tant de parcelles PAR IMAGE, donc
   `FREIN` la ralentit d'autant (cinq secondes sans lui, plus de dix avec, à la piscine en chantier) ; à dix secondes, l'alerte accusait le jeu à tort. Rend { mini, lent } : `lent`, les secondes passées si ça bouge encore. */
async function stable(p) {
  const t = Date.now(); let b = await vignette(p), a = lire(b);
  while (Date.now() - t < 20000) { await dodo(300); const b2 = await vignette(p), a2 = lire(b2), d = ecart(a, a2, 45); a = a2; b = b2; if (d < 0.004) return { brut: b, mini: a, lent: 0 }; }
  return { brut: b, mini: a, lent: Math.round((Date.now() - t) / 1000) };
}
/* Une image presque d'une seule couleur : écran noir, monde absent. */
function vide({ data, width, height }) {
  const n = new Map(); let t = 0;
  for (let y = 15; y < height - 35; y += 2) for (let x = 0; x < width; x += 2) { const i = (y * width + x) * 4, k = (data[i] >> 4 << 8) | (data[i + 1] >> 4 << 4) | (data[i + 2] >> 4); n.set(k, (n.get(k) || 0) + 1); t++; }
  const m = Math.max(...n.values()) / t;
  return m > 0.93 ? `${Math.round(m * 100)} % de l'image d'une seule couleur (écran vide ?)` : null;
}

/* ── 2. Les portes ── */
const portes = [];
async function franchir(p, dossier, { porte: d, i }) {
  if (p.amb !== "jour") await ambiance(p, "jour");
  const r = { nom: d.nom, vues: [], i }; portes.push(r);
  const vue = async (quoi) => { await p.cran(2); await dodo(900); const f = `porte-${i}-${r.vues.length}.jpg`; await p.photo(path.join(dossier, f)); r.vues.push({ quoi, f }); };
  const av = await aller(p, { key: "porte " + d.nom, lieu: d.lieu, avant: d.avant }); await heure(p); await vue("devant");
  const pousser = async (dir, bon) => { for (let k = 0; k < 9; k++) { await p.touche("KeyE", 60); await dodo(150); const z = await p.js("await window.__pose(); return window.__zone();"); p.zone = z.zone; if (z.zone === bon) return z; await p.touche(dir, 350); } return null; };
  if (!(await pousser("ArrowUp", d.dedans))) { r.etat = "entrée impossible"; alertes.push(`porte ${d.nom} : impossible d'entrer (marcher vers la porte, puis E)`); }
  else {
    await vue("dedans");
    const dehors = await pousser(d.sortie || "ArrowDown", "town");
    if (!dehors) { r.etat = "sortie impossible"; alertes.push(`porte ${d.nom} : impossible de ressortir en revenant sur ses pas`); }
    else { await vue("ressorti"); r.ecart = +Math.hypot(dehors.x - av.x, dehors.y - av.y).toFixed(1); if (r.ecart > 5) alertes.push(`porte ${d.nom} : on ressort à ${r.ecart} cases de l'endroit où l'on est entré`); }
  }
  if (d.apres) await p.js(d.apres);
}

/* Sur batterie en économie d'énergie, le même jeu paraît deux fois plus lent : à dire à côté du chiffre, sinon on compare deux machines. */
function econome() { try { return /lowpowermode\s+1/.test(execSync("pmset -g", { encoding: "utf8" })); } catch (e) { return false; } }
/* ── 3. La fluidité. Une image = plusieurs rappels de même horodatage : on additionne (docs/AUDIT-2026-12.md, « Méthode »). ── */
const mesures = [];
async function chronometrer(p) {
  const lireTemps = async (nom) => {
    const ft = await p.js("return window.__ft.map(([t, d]) => [Math.round(t * 100) / 100, Math.round(d * 100) / 100]);");
    const im = new Map(); for (const [t, d] of ft) im.set(t, (im.get(t) || 0) + d);
    const ts = [...im.keys()].sort((a, b) => a - b), calc = [...im.values()].sort((a, b) => a - b); let saute = 0, pire = 0;
    for (let i = 1; i < ts.length; i++) { const e = ts[i] - ts[i - 1]; pire = Math.max(pire, e); if (e > 25) saute += Math.round(e / 16.67) - 1; }
    const m = { nom, images: ts.length, median: +(calc[calc.length >> 1] || 0).toFixed(1), sautees: saute, pire: Math.round(pire) }; mesures.push(m);
    if (saute > (ts.length + saute) * SAUTE_ALERTE) alertes.push(`fluidité, ${nom} : ${saute} images sautées sur ${ts.length + saute}, pire arrêt ${m.pire} ms`);
  };
  for (const amb of opt.jour ? ["jour"] : ["jour", "neige"]) {
    await ambiance(p, amb);
    for (const l of FLUIDITE) {
      await aller(p, { key: "fluidité " + l.nom, lieu: l.lieu }); await heure(p);
      for (const cran of [1, 2]) {
        await p.cran(cran); await dodo(2000);
        await p.js("window.__ft.length = 0;"); await p.touche("ArrowRight", 1700); await p.touche("ArrowLeft", 1700); await lireTemps(`${l.nom}, ${amb}, marche, cran ${cran}`);
      }
      await p.js("window.__ft.length = 0;"); await p.cran(1); await dodo(800); await p.cran(2); await dodo(800); await lireTemps(`${l.nom}, ${amb}, zoom de 2 à 1 et retour`);
    }
  }
}

/* ── 4. Les planches : composées par Chrome (il sait écrire), relues comme des images. ── */
const STYLE = "body{margin:0;background:#16181d;color:#eceef2;font:600 15px system-ui;padding:10px;width:1540px}h2{font-size:19px;margin:8px 0 6px}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:14px}figure{margin:0;position:relative}img{width:100%;display:block}figcaption{position:absolute;left:0;top:0;background:#000b;padding:2px 8px}";
const ORDRE = Object.keys(AMBIANCES);
const LEGENDE = (q) => `${q.amb}, cran ${q.cran}`;
async function planche(port, dossier, nom, corps) {
  const html = path.join(dossier, nom + ".html"); fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>${STYLE}</style>${corps}`);
  const p = await Page.ouvrir(port); await p.envoi("Page.navigate", { url: "file://" + html });
  for (let i = 0; i < 100; i++) { await dodo(100); if (await p.js("return document.readyState === 'complete' && [...document.images].every((i) => i.complete);").catch(() => false)) break; }
  const h = await p.js("return Math.ceil(document.body.getBoundingClientRect().height);");
  await p.envoi("Emulation.setDeviceMetricsOverride", { width: 1560, height: h, deviceScaleFactor: 1, mobile: false }); await dodo(150);
  await p.photo(path.join(dossier, nom + ".png"), true); p.fermer(); fs.unlinkSync(html);
  return path.join(dossier, nom + ".png");
}
const fig = (src, t) => `<figure><img src="${src}"><figcaption>${t}</figcaption></figure>`;
/* L'écart entre deux vignettes : la part de petits carrés (4 px, soit 16 à l'écran) dont la couleur moyenne a bougé. Un passant ou un reflet sur l'eau en déplace quelques-uns
   (jusqu'à 7 % sur le lac, 3 % dans la cathédrale), un bâtiment disparu 10 à 20 %. Épreuve du 2026-12-25 : l'image de la mairie bloquée exprès, ses vues sortent en tête. */
function ecart(A, B, seuil = 14) {
  if (A.width !== B.width || A.height !== B.height) return 1; let n = 0, t = 0; const P = 4;
  for (let y = 0; y + P <= A.height; y += P) for (let x = 0; x + P <= A.width; x += P) { const d = [0, 0, 0]; for (let v = 0; v < P; v++) for (let u = 0; u < P; u++) { const i = ((y + v) * A.width + x + u) * 4; for (let c = 0; c < 3; c++) d[c] += A.data[i + c] - B.data[i + c]; } t++; if (Math.max(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2])) / (P * P) > seuil) n++; }
  return n / t;
}

/* ── Le déroulé ── */
const t0 = Date.now(), dossier = path.join(SORTIE, opt.pour), avant = opt.contre && path.join(SORTIE, opt.contre);
if (avant && !fs.existsSync(path.join(avant, "rapport.json"))) mourir(`aucune tournée gardée sous le nom « ${opt.contre} » (la faire avec --pour ${opt.contre}).`);
fs.mkdirSync(SORTIE, { recursive: true });
fs.writeFileSync(path.join(SORTIE, ".gitignore"), "*\n");   // des centaines de photos : elles n'ont rien à faire dans GitHub Desktop
fs.rmSync(dossier, { recursive: true, force: true }); fs.mkdirSync(dossier, { recursive: true });
const temps = {}, etape = (nom) => { const n = Date.now(); if (etape.nom) temps[etape.nom] = Math.round((n - etape.t) / 1000); etape.nom = nom; etape.t = n; };
const fermer = () => { for (const x of chromes) try { x.chrome.kill(); } catch (e) { /* déjà fermé */ } if (!opt.serveurs) for (const p of lances) { try { process.kill(-p.pid); } catch (e) { /* déjà fermé */ } } else for (const p of lances) p.unref(); };
process.on("SIGINT", () => { fermer(); process.exit(130); });
let code = 0;
try {
  etape("démarrage"); await serveurs(); etape("photos et portes");
  const file = lots(), pages = await Promise.all(Array.from({ length: Math.min(OUVRIERS, file.length) }, () => ouvrier(dossier, file)));
  portes.sort((a, b) => a.i - b.i);
  // La fluidité ensuite, seule et sans frein : tous les Chrome des photos sont fermés d'abord.
  for (const x of chromes) x.chrome.kill();
  etape("fluidité"); if (faireFluidite) { await dodo(1500); const p = await entrer(await ouvrirChrome()); pages.push(p); await chronometrer(p); chromes.at(-1).chrome.kill(); }
  const erreurs = new Map(); for (const e of pages.flatMap((q) => q.erreurs)) { const k = e.genre + e.texte, v = erreurs.get(k); if (v) v.fois += e.fois; else erreurs.set(k, { ...e }); }
  for (const e of erreurs.values()) if (!/favicon|Download the React DevTools/.test(e.texte)) alertes.push(`${e.genre} (${e.ou}${e.fois > 1 ? `, ${e.fois} fois` : ""}) : ${e.texte}`);
  etape("planches"); const port = await ouvrirChrome(), fichiers = [];

  const blocs = visites.map((l) => `<h2>${l.nom}</h2><div class="g">${photos.filter((q) => q.lieu === l.key).sort((a, b) => ORDRE.indexOf(a.amb) - ORDRE.indexOf(b.amb) || a.cran - b.cran).map((q) => fig(q.f, LEGENDE(q))).join("")}</div>`);
  const paires = []; for (let i = 0; i < blocs.length; i += 2) paires.push(blocs.slice(i, i + 2).join(""));
  for (let i = 0; i < paires.length; i += 4) fichiers.push(...await Promise.all(paires.slice(i, i + 4).map((b, j) => planche(port, dossier, `planche-${String(i + j + 1).padStart(2, "0")}`, b))));
  if (portes.length) fichiers.push(await planche(port, dossier, "portes", portes.map((r) => `<h2>${r.nom}${r.etat ? " : " + r.etat : ` : ressorti à ${r.ecart} cases`}</h2><div class="g">${r.vues.map((v) => fig(v.f, v.quoi)).join("")}</div>`).join("")));
  let ecarts = [];
  if (avant) {
    const mini = (d, q) => lire(fs.readFileSync(path.join(d, q.f + ".mini")));
    ecarts = photos.filter((q) => fs.existsSync(path.join(avant, q.f + ".mini"))).map((q) => ({ ...q, d: ecart(mini(avant, q), mini(dossier, q)) })).filter((q) => q.d > 0.02).sort((a, b) => b.d - a.d);
    for (let i = 0; i < ecarts.length && i < 24; i += 4) fichiers.push(await planche(port, dossier, `ecarts-${String(i / 4 + 1).padStart(2, "0")}`, ecarts.slice(i, i + 4).map((q) => `<h2>${q.nom}, ${LEGENDE(q)} : ${Math.round(q.d * 100)} % de l'image a changé</h2><div class="g" style="grid-template-columns:1fr 1fr">${fig(path.join("..", opt.contre, q.f), "avant")}${fig(q.f, "après")}</div>`).join("")));
    const ref = JSON.parse(fs.readFileSync(path.join(avant, "rapport.json"), "utf8")), vieux = ref.mesures || [];
    if (mesures.length && vieux.length && !!ref.econome !== econome()) alertes.push("fluidité : la tournée d'avant n'était pas dans le même mode d'énergie, ses temps ne se comparent pas");
    for (const m of mesures) { const v = vieux.find((x) => x.nom === m.nom); if (v && m.median > v.median * 1.25 && m.median - v.median > 1) alertes.push(`plus lent qu'avant, ${m.nom} : ${v.median} → ${m.median} ms de calcul par image`); }
  }
  fs.writeFileSync(path.join(dossier, "rapport.json"), JSON.stringify({ alertes, econome: econome(), mesures, portes, ecarts: ecarts.map(({ lieu, amb, cran, d }) => ({ lieu, amb, cran, d: +d.toFixed(3) })), photos }, null, 1));
  fs.writeFileSync(path.join(dossier, "index.html"), `<!doctype html><meta charset="utf-8"><title>Tournée d'Arcardi</title><style>${STYLE.replace("width:1540px", "max-width:1540px;margin:auto")}</style><h1>Tournée</h1><ul>${alertes.map((a) => `<li>${a.replace(/</g, "&lt;")}</li>`).join("") || "<li>Rien à signaler.</li>"}</ul>${blocs.join("").replace(/<img src="([^"]+)">/g, '<a href="$1"><img loading="lazy" src="$1"></a>')}`);

  etape(null); console.log(`\nTOURNÉE — ${photos.length} photos, ${portes.length} portes, ${mesures.length} mesures, en ${Math.round((Date.now() - t0) / 1000)} s (${Object.entries(temps).map(([k, v]) => `${k} ${v}`).join(", ")})`);
  if (mesures.length) { console.log("\n  calcul médian · images sautées · pire arrêt" + (econome() ? "   (Mac en économie d'énergie : chiffres pessimistes)" : "")); for (const m of mesures) console.log(`  ${m.nom.padEnd(44)} ${String(m.median).padStart(5)} ms · ${String(m.sautees).padStart(3)} / ${m.images + m.sautees} · ${m.pire} ms`); }
  console.log(alertes.length ? `\nÀ REGARDER (${alertes.length}) :\n` + alertes.map((a) => "  · " + a).join("\n") : "\nRien à signaler automatiquement.");
  if (avant) console.log(`\n${ecarts.length} photo(s) changée(s) par rapport à « ${opt.contre} »${ecarts.length ? " : " + ecarts.slice(0, 8).map((q) => `${q.lieu} ${q.amb} ${q.cran} (${Math.round(q.d * 100)} %)`).join(", ") : ""}`);
  if (avant && !photos.length) console.log("(aucune photo dans cette tournée : seules les mesures sont comparées)");
  console.log("\nPlanches À LIRE (l'œil juge, pas ce texte) :\n" + fichiers.map((f) => "  " + path.relative(RACINE, f)).join("\n"));
  code = alertes.length ? 1 : 0;
} catch (e) { console.error("TOURNÉE INTERROMPUE — " + (e && e.stack || e)); code = 2; }
fermer();
await dodo(300);
for (const x of chromes) fs.rmSync(x.profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
process.exit(code);
