/* =============================================================================
   verify-ousthat.mjs — LES MODES GÉOGRAPHIQUES SONT-ILS COHÉRENTS ET BRANCHÉS ?
   -----------------------------------------------------------------------------
   Ce banc appelle les règles pures réellement utilisées par le jeu, puis tient
   leurs jonctions avec le catalogue, le réseau hôte, Google Maps Embed,
   MapLibre/OpenFreeMap et la notice MIT des lieux.

   Usage : node tools/verify-ousthat.mjs
   Falsification : node tools/verify-ousthat.mjs --falsify
   ========================================================================== */
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { createRequire } from "module";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ousthat-"));
let rulesSrc = fs.readFileSync(path.join(ROOT, "components", "ousthat", "rules.js"), "utf8");
if (process.argv.includes("--falsify")) {
  // Mutation volontaire : un banc honnête doit voir disparaître les dégâts.
  rulesSrc = rulesSrc
    .replace("Math.round((bestScore - team.score) * multiplier)", "0")
    .replace("Math.round(difference * multiplier)", "0");
}
fs.writeFileSync(path.join(tmp, "rules.mjs"), rulesSrc);
const countriesSrc = fs.readFileSync(path.join(ROOT, "components", "ousthat", "countries.js"), "utf8");
fs.writeFileSync(path.join(tmp, "countries.mjs"), countriesSrc);
const locationsDataSrc = fs.readFileSync(path.join(ROOT, "components", "ousthat", "locationsData.js"), "utf8");
fs.writeFileSync(path.join(tmp, "locationsData.mjs"), locationsDataSrc);
// Une carte de plus (maps.js) = un fichier mapData.<id>.js de plus, importé
// depuis maps.js — repéré ici par motif et copié avec le même traitement,
// pour que ce banc n'ait plus à être retouché à chaque carte ajoutée.
let mapsSrc = fs.readFileSync(path.join(ROOT, "components", "ousthat", "maps.js"), "utf8")
  .replaceAll('from "./locationsData"', 'from "./locationsData.mjs"');
for (const [, mapDataBase] of mapsSrc.matchAll(/from ["']\.\/(mapData\.[a-z0-9-]+)["']/g)) {
  const mapDataSrc = fs.readFileSync(path.join(ROOT, "components", "ousthat", `${mapDataBase}.js`), "utf8");
  fs.writeFileSync(path.join(tmp, `${mapDataBase}.mjs`), mapDataSrc);
}
mapsSrc = mapsSrc.replace(/from (["'])\.\/(mapData\.[a-z0-9-]+)\1/g, 'from "./$2.mjs"');
fs.writeFileSync(path.join(tmp, "maps.mjs"), mapsSrc);
const locationsSrc = fs.readFileSync(path.join(ROOT, "components", "ousthat", "locations.js"), "utf8")
  .replaceAll('from "./rules"', 'from "./rules.mjs"')
  .replaceAll('from "./countries"', 'from "./countries.mjs"')
  .replaceAll('from "./maps"', 'from "./maps.mjs"');
fs.writeFileSync(path.join(tmp, "locations.mjs"), locationsSrc);

// strings.js n'importe rien : chargé tel quel, pour lire les textes du module
// lui-même plutôt que de les chercher par motif dans le source (2026-09-19).
// Même traitement pour le style de carte (2026-12-22, W-01) : on compte les
// couches que MapLibre recevra, pas les mots du source.
fs.writeFileSync(path.join(tmp, "guessMapStyle.mjs"), fs.readFileSync(path.join(ROOT, "components", "ousthat", "guessMapStyle.js"), "utf8"));
fs.writeFileSync(path.join(tmp, "strings.mjs"), fs.readFileSync(path.join(ROOT, "components", "ousthat", "strings.js"), "utf8"));

const R = await import(pathToFileURL(path.join(tmp, "rules.mjs")).href);
const C = await import(pathToFileURL(path.join(tmp, "countries.mjs")).href);
const L = await import(pathToFileURL(path.join(tmp, "locations.mjs")).href);
const S = await import(pathToFileURL(path.join(tmp, "strings.mjs")).href);
const G = await import(pathToFileURL(path.join(tmp, "guessMapStyle.mjs")).href);
let fails = 0, total = 0;
const ok = (name, condition, detail = "") => {
  total++;
  console.log(`${condition ? "  OK  " : "ÉCHEC "} ${name}${detail ? " — " + detail : ""}`);
  if (!condition) fails++;
};
const near = (a, b, tolerance) => Math.abs(a - b) <= tolerance;
const section = (name) => console.log(`\n=== ${name} ===\n`);

section("coordonnées et distances");
ok("un point est à distance nulle de lui-même", R.haversineDistanceKm({ lat: 12.3456789, lng: -45.6 }, { lat: 12.3456789, lng: -45.6 }) === 0);
const parisLondon = R.haversineDistanceKm({ lat: 48.8566, lng: 2.3522 }, { lat: 51.5074, lng: -0.1278 });
ok("Paris–Londres reste dans l'ordre de grandeur géodésique", near(parisLondon, 343.56, .5), `${parisLondon.toFixed(3)} km`);
const antipodes = R.haversineDistanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 180 });
ok("deux antipodes valent π fois le rayon terrestre", near(antipodes, Math.PI * R.EARTH_RADIUS_KM, 1e-7), `${antipodes.toFixed(6)} km`);
const dateline = R.haversineDistanceKm({ lat: 0, lng: 179.9 }, { lat: 0, lng: -179.9 });
ok("l'antiméridien prend le chemin de 0,2°, pas celui de 359,8°", near(dateline, 22.239, .02), `${dateline.toFixed(3)} km`);
ok("les longitudes sont normalisées des deux côtés", R.normalizeLng(181) === -179 && R.normalizeLng(-181) === 179);
ok("une latitude impossible est refusée", R.normalizeGuess({ lat: 90.0001, lng: 0 }) === null);
ok("la précision décimale n'est pas tronquée", R.normalizeGuess({ lat: 12.123456789012, lng: -7.987654321098 }).lat === 12.123456789012);

section("score, multiplicateurs et dégâts");
const validConfig = R.validateConfig({ initialHp: 8500, roundSeconds: 90, finalSeconds: 12, multipliers: true, multiplierStartRound: 4, multiplierIncrement: .7 });
ok("une configuration complète dans les bornes est conservée", validConfig.ok && validConfig.value.initialHp === 8500 && validConfig.value.multiplierIncrement === .7);
const invalidConfig = R.validateConfig({ initialHp: 0, roundSeconds: 19, finalSeconds: 61, multipliers: true, multiplierStartRound: 1, multiplierIncrement: 9 });
ok("chaque réglage hors borne est refusé", !invalidConfig.ok && invalidConfig.errors.length === 5);
ok("25 m inclus donnent exactement 5 000", R.distanceScore(.025) === 5000);
ok("juste après 25 m, le score parfait devient impossible", R.distanceScore(.025001) === 4999);
ok("le score décroît strictement sur trois distances mondiales", R.distanceScore(100) > R.distanceScore(1000) && R.distanceScore(1000) > R.distanceScore(5000));
ok("les distances invalides ne donnent aucun point", R.distanceScore(-1) === 0 && R.distanceScore(Infinity) === 0);
ok("l'augmentation commence à la manche configurée", [1, 1, 1, 1, 1.5, 2].every((value, index) => R.roundMultiplier(index + 1, R.DEFAULT_CONFIG) === value));
ok("les multiplicateurs désactivés restent à ×1", R.roundMultiplier(99, { ...R.DEFAULT_CONFIG, multipliers: false }) === 1);

const seats = [{ id: "p1", teamId: "t1" }, { id: "p2", teamId: "t2" }];
const teams = [{ id: "t1", hp: 6000 }, { id: "t2", hp: 6000 }];
const perfectVsNone = R.resolveRound({ seats, teams, answers: { p1: { confirmed: { lat: 0, lng: 0 } } }, target: { lat: 0, lng: 0 }, round: 1 });
ok("5 000 contre aucune réponse infligent 5 000 au seul perdant", perfectVsNone.damage === 5000 && perfectVsNone.damagedTeamId === "t2" && perfectVsNone.teams[0].hp === 6000 && perfectVsNone.teams[1].hp === 1000);
const proposalAtExpiry = R.resolveRound({ seats, teams, answers: { p1: { proposal: { lat: 0, lng: 0 } } }, target: { lat: 0, lng: 0 }, round: 1 });
ok("un marqueur non confirmé compte à l'expiration", proposalAtExpiry.players[0].score === 5000 && proposalAtExpiry.players[0].answered && !proposalAtExpiry.players[0].confirmed);
const tie = R.resolveRound({ seats, teams, answers: {}, target: { lat: 0, lng: 0 }, round: 8 });
ok("une égalité, même multipliée, ne fait aucun dégât", tie.damage === 0 && tie.damagedTeamId === null && tie.teams.every((team) => team.hp === 6000));
const knockout = R.resolveRound({ seats, teams: [{ id: "t1", hp: 4000 }, { id: "t2", hp: 4000 }], answers: { p1: { confirmed: { lat: 0, lng: 0 } } }, target: { lat: 0, lng: 0 }, round: 1 });
ok("les PV sont bornés à zéro et la victoire revient à l'autre camp", knockout.teams.find((team) => team.id === "t2").hp === 0 && knockout.winnerTeamId === "t1");
const threeSeats = [{ id: "p1", teamId: "t1" }, { id: "p2", teamId: "t2" }, { id: "p3", teamId: "t3" }];
const threeTeams = [{ id: "t1", hp: 6000 }, { id: "t2", hp: 6000 }, { id: "t3", hp: 6000 }];
const threeWay = R.resolveRound({ seats: threeSeats, teams: threeTeams, answers: { p1: { confirmed: { lat: 0, lng: 0 } }, p2: { confirmed: { lat: 0, lng: 1 } } }, target: { lat: 0, lng: 0 }, round: 1 });
ok("à trois, chaque poursuivant subit son propre écart avec le meilleur", threeWay.teams.find((team) => team.id === "t1").damage === 0 && threeWay.teams.find((team) => team.id === "t2").damage > 0 && threeWay.teams.find((team) => team.id === "t3").damage === 5000);
const withEliminated = threeWay.teams.map((team) => team.id === "t3" ? { ...team, hp: 0 } : team);
ok("un joueur éliminé sort des réponses attendues mais reste dans l'état", R.activeSeats(threeSeats, withEliminated).length === 2 && withEliminated.length === 3);

section("pays, séries et parties courtes");
const countryRound = R.resolveCountryRound({ seats: threeSeats, answers: { p1: { confirmed: "FR" }, p2: { proposal: "FR" }, p3: { confirmed: "DE" } }, targetCountry: "FR" });
ok("le pays confirmé et le dernier pays proposé comptent tous les deux", countryRound.players[0].correct && countryRound.players[1].correct && !countryRound.players[2].correct);
const countryTotals = R.addCountryScores({ p1: 2, p2: 1 }, countryRound.players);
ok("les scores pays s'additionnent sans effacer une série précédente", countryTotals.p1 === 3 && countryTotals.p2 === 2 && countryTotals.p3 === 0);
ok("les ex aequo de tête sont tous gagnants", JSON.stringify(R.matchWinners(threeSeats, { p1: 4, p2: 4, p3: 2 })) === JSON.stringify(["p1", "p2"]));
ok("les deux formats courts restent fixés à cinq manches", R.SOLO_ROUNDS === 5 && R.MULTI_COUNTRY_ROUNDS === 5);

section("échéances, verrou et reprise");
ok("le délai final ne rallonge jamais la manche", R.finalDeadline(10_000, 20_000, 15) === 20_000 && R.finalDeadline(10_000, 100_000, 15) === 25_000);
ok("une réponse est acceptée jusqu'à l'échéance incluse", R.canAcceptAnswer({ phase: "playing", now: 2000, deadline: 2000, answer: null }));
ok("une réponse tardive ou déjà confirmée est refusée", !R.canAcceptAnswer({ phase: "playing", now: 2001, deadline: 2000, answer: null }) && !R.canAcceptAnswer({ phase: "playing", now: 1000, deadline: 2000, answer: { confirmed: { lat: 0, lng: 0 } } }));
ok("le signalement reste ouvert pendant preparing/countdown, peu importe l'échéance ou une réponse déjà là", R.canVoidLocation({ phase: "preparing", now: 5000, limit: 1000, anyConfirmed: true }) && R.canVoidLocation({ phase: "countdown", now: 5000, limit: null, anyConfirmed: false }));
ok("en durée limitée, le signalement suit l'échéance comme une réponse (ouvert avant, fermé après)", R.canVoidLocation({ phase: "playing", now: 1999, limit: 2000, anyConfirmed: false }) && !R.canVoidLocation({ phase: "playing", now: 2001, limit: 2000, anyConfirmed: false }));
ok("une réponse déjà confirmée ferme le signalement, même sans échéance à comparer", !R.canVoidLocation({ phase: "playing", now: 999999, limit: null, anyConfirmed: true }));
// Audit 2026-09-11 : limit === null en playing (manche illimitée, personne
// n'a encore confirmé) bloquait TOUJOURS le signalement (now <= null vaut
// now <= 0, donc toujours faux) — silencieusement, le bouton restait affiché
// mais chaque clic était refusé côté hôte. Corrigé pour suivre le même garde
// que canAcceptAnswer (deadline/limit === null = pas d'échéance à comparer).
ok("une manche illimitée où personne n'a confirmé reste signalable en playing, corrigé au 2026-09-11", R.canVoidLocation({ phase: "playing", now: 999999999, limit: null, anyConfirmed: false }));
ok("la confirmation prime toujours sur une proposition plus récente", R.effectiveAnswer({ confirmed: { lat: 1, lng: 2 }, proposal: { lat: 3, lng: 4 } }).lat === 1);
ok("une manche ne peut être résolue qu'une fois et avec le bon identifiant", R.canResolveRound({ phase: "playing", roundId: "r1", resolvedRoundId: null }, "r1") && !R.canResolveRound({ phase: "playing", roundId: "r1", resolvedRoundId: "r1" }, "r1") && !R.canResolveRound({ phase: "playing", roundId: "r1", resolvedRoundId: null }, "r2"));
const rematch = R.resetForRematch({ config: R.DEFAULT_CONFIG, teams, result: { old: true }, winnerTeamId: "t1", retry: 4 }, ["a", "b"], "match-2");
ok("la revanche garde les règles mais remet PV, manche et réponses à zéro", rematch.phase === "preparing" && rematch.round === 1 && rematch.retry === 0 && rematch.roundId === "match-2:1:0" && rematch.teams.every((team) => team.hp === 6000) && Object.keys(rematch.answers).length === 0 && rematch.winnerTeamId === null);

section("durée de manche Illimitée (2026-09-07) — règles pures");
// Sentinel choisi précisément pour survivre à la tuyauterie JSON du jeu
// (broadcast Realtime + rooms.game_state) : Infinity y serait devenu null,
// indiscernable d'une valeur absente — voir ROUND_SECONDS_UNLIMITED.
ok("le sentinel d'illimité est un nombre fini ordinaire, jamais Infinity (qui ne survit pas à un JSON.stringify)", Number.isFinite(R.ROUND_SECONDS_UNLIMITED) && JSON.parse(JSON.stringify({ v: Infinity })).v === null);
ok("0 est un roundSeconds valide : durée illimitée, conservée telle quelle", R.validateConfig({ ...R.DEFAULT_CONFIG, roundSeconds: R.ROUND_SECONDS_UNLIMITED }).ok && R.validateConfig({ ...R.DEFAULT_CONFIG, roundSeconds: R.ROUND_SECONDS_UNLIMITED }).value.roundSeconds === R.ROUND_SECONDS_UNLIMITED);
ok("un roundSeconds sous 20 mais différent du sentinel reste refusé", !R.validateConfig({ ...R.DEFAULT_CONFIG, roundSeconds: 5 }).ok);
ok("isUnlimitedRound reconnaît le sentinel, jamais une vraie petite valeur ni une config absente", R.isUnlimitedRound({ roundSeconds: 0 }) && !R.isUnlimitedRound({ roundSeconds: 20 }) && !R.isUnlimitedRound(undefined));
ok("une échéance nulle en cours de manche n'empêche plus les réponses (manche illimitée), mais la phase reste vérifiée", R.canAcceptAnswer({ phase: "playing", now: 999999999, deadline: null, answer: null }) && !R.canAcceptAnswer({ phase: "setup", now: 1, deadline: null, answer: null }));
ok("le délai final ne s'active jamais sur une manche sans échéance", R.finalDeadline(10_000, null, 15) === null);

section("sélection mondiale");
// Depuis le 2026-09-06 le stock mélange les 38 lieux WorldGuessr et la carte
// personnelle de Guillaume (~1500 lieux après déduplication, panoId et pays
// souvent absents) : les contrôles qui supposaient un panoId et un pays sur
// CHAQUE entrée, et aucune répétition de pays, ne tiennent plus — voir
// locationsData.js et tools/import-locations.mjs.
ok("au moins 1000 panoramas sont livrés", L.LOCATIONS.length >= 1000, `${L.LOCATIONS.length} lieux`);
const withCountry = L.LOCATIONS.filter((place) => place.country);
const distinctCountries = new Set(withCountry.map((place) => place.country));
ok("au moins 50 pays distincts sont couverts", distinctCountries.size >= 50, `${distinctCountries.size} pays`);
ok("chaque panorama garde des coordonnées et une orientation complètes", L.LOCATIONS.every((place) => R.normalizeGuess(place) && (place.panoId === null || (typeof place.panoId === "string" && place.panoId.length > 10)) && Number.isFinite(place.heading) && Number.isFinite(place.pitch) && Number.isFinite(place.fov)));
ok("les codes pays produisent un drapeau de révélation sûr", L.countryFlag("FR") === "🇫🇷" && L.countryFlag("?") === "🏳️");
ok("un pays de panorama, quand il existe, appartient toujours à la recherche GeoGuessr", L.LOCATIONS.every((place) => place.country === null || C.COUNTRY_BY_CODE[place.country]), `${C.COUNTRIES.length} choix admis, ${withCountry.length} lieux rattachés`);
const panoIds = L.LOCATIONS.filter((place) => place.panoId).map((place) => place.panoId);
ok("aucun panoId n'est dupliqué dans le stock", panoIds.length === new Set(panoIds).size, `${panoIds.length} panoId`);
const qcm = C.countryChoices("GR", "round-1", 4);
ok("le QCM est déterministe, unique et contient toujours la bonne réponse", qcm.length === 4 && new Set(qcm).size === 4 && qcm.includes("GR") && JSON.stringify(qcm) === JSON.stringify(C.countryChoices("GR", "round-1", 4)));

const orderA = L.locationOrder("same-match"), orderB = L.locationOrder("same-match"), orderC = L.locationOrder("other-match");
ok("le mélange Pinpoint est déterministe pour tous les clients", JSON.stringify(orderA) === JSON.stringify(orderB));
ok("deux matchs changent réellement l'ordre", JSON.stringify(orderA) !== JSON.stringify(orderC));
// Comparé à la carte PAR DÉFAUT, pas à L.LOCATIONS (union de toutes les
// cartes) : les deux coïncident tant qu'une seule carte existe, mais
// divergeront le jour où une deuxième s'ajoute au registre (maps.js) — voir
// le commentaire de tête sur les bancs qui rétrécissent sans qu'on le sache.
const defaultMapLocations = L.MAP_BY_ID["beautiful-world"].locations;
const playable = L.playableCount(L.MAP_BY_ID["beautiful-world"]);
ok("un ordre Pinpoint contient TOUTE la carte par défaut, pays ou non, exactement une fois (lieux retirés exceptés)", orderA.length === playable && new Set(orderA).size === playable && orderA.every((id) => L.LOCATION_BY_ID[id] && !L.RETIRED_LOCATION_IDS.includes(id)));

const countryOrderA = L.locationOrder("same-match", "country"), countryOrderB = L.locationOrder("other-match", "country");
const withCountryDefaultMap = defaultMapLocations.filter((place) => place.country);
ok("un ordre Pays ne contient QUE les lieux rattachés à un pays, exactement une fois", countryOrderA.length === withCountryDefaultMap.length && new Set(countryOrderA).size === withCountryDefaultMap.length && countryOrderA.every((id) => L.LOCATION_BY_ID[id].country !== null));
ok("le mode Pays exclut réellement des lieux que le mode Pinpoint inclut", countryOrderA.length < orderA.length);

section("cartes (maps.js, 2026-09-06)");
ok("le registre expose au moins la carte par défaut, cohérente avec rules.js", L.MAPS.length >= 1 && L.MAPS.some((m) => m.id === "beautiful-world") && R.GAME_MAP_IDS.includes("beautiful-world"));
ok("chaque carte du registre est admise par validateConfig", L.MAPS.every((m) => R.GAME_MAP_IDS.includes(m.id)));
ok("un mapId inconnu retombe sur la carte par défaut plutôt que de planter", R.validateConfig({ mapId: "carte-imaginaire" }).value.mapId === "beautiful-world" && L.locationOrder("x", "pinpoint", "carte-imaginaire").length === playable);
ok("un mapId explicite restreint bien le tirage à cette carte", JSON.stringify(L.locationOrder("same-match", "pinpoint", "beautiful-world")) === JSON.stringify(orderA));
ok("la config par défaut pointe déjà vers Beautiful World", R.DEFAULT_CONFIG.mapId === "beautiful-world");
ok("deux matchs Pays changent aussi l'ordre", JSON.stringify(countryOrderA) !== JSON.stringify(countryOrderB));

section("jonctions catalogue, réseau et fournisseurs");
const page = fs.readFileSync(path.join(ROOT, "app", "room", "[code]", "page.js"), "utf8");
const game = fs.readFileSync(path.join(ROOT, "components", "ousthat", "OusThatGame.js"), "utf8");
const frame = fs.readFileSync(path.join(ROOT, "components", "ousthat", "StreetViewFrame.js"), "utf8");
const map = fs.readFileSync(path.join(ROOT, "components", "ousthat", "GuessMap.js"), "utf8");
const portal = fs.readFileSync(path.join(ROOT, "components", "ousthat", "MapPortal.js"), "utf8");
const mapStyle = fs.readFileSync(path.join(ROOT, "components", "ousthat", "guessMapStyle.js"), "utf8");
const shieldLayerSrc = fs.readFileSync(path.join(ROOT, "components", "ousthat", "shieldLayer.js"), "utf8");
const i18n = fs.readFileSync(path.join(ROOT, "lib", "i18n.js"), "utf8");
const rulesCopy = fs.readFileSync(path.join(ROOT, "lib", "gameRules.js"), "utf8");
const notice = fs.readFileSync(path.join(ROOT, "components", "ousthat", "THIRD_PARTY_NOTICES.md"), "utf8");
const css = fs.readFileSync(path.join(ROOT, "app", "globals.css"), "utf8");
const stringsSrc = fs.readFileSync(path.join(ROOT, "components", "ousthat", "strings.js"), "utf8");
ok("le catalogue ouvre le solo et borne le multijoueur à huit", /ousthat:\s*\{[^\n]*maxPlayers:\s*8/.test(page) && !/ousthat:\s*\{[^\n]*minPlayers:/.test(page) && page.includes('"worldle", "ousthat"'));
ok("MapLibre est isolé du serveur et le plein écran échappe au transform de la porte", /dynamic\(\(\) => import\("@\/components\/ousthat\/OusThatGame"\),\s*\{[\s\S]{0,100}ssr:\s*false/.test(page) && /body\.ousthat-active \.door-content\{[^}]*transform:none/.test(css));
ok("les joueurs hors ligne sont écartés des sièges", /OusThatGame[^\n]*players=\{online === null \? players : players\.filter/.test(page));
ok("le nom exact et la description existent dans les deux langues", (i18n.match(/nameOusThat:\s*"Où's that \?"/g) || []).length === 2 && (i18n.match(/tagOusThat:/g) || []).length === 2);
ok("les règles des quatre parcours sont bilingues", (rulesCopy.match(/ousthat:/g) || []).length === 1 && rulesCopy.includes("Country Streak :") && rulesCopy.includes("Country Streak:") && rulesCopy.includes("jusqu’à 8 joueurs") && rulesCopy.includes("one to eight players"));
ok("les invités ne font que demander et l'hôte seul applique/persiste", game.includes('event: "request"') && game.includes('event: "apply"') && /if \(!isHost\) return;[\s\S]{0,180}saveGameState/.test(game));
ok("la reconnexion transporte des durées, jamais une comparaison d'horloges clientes", game.includes("remainingMs") && game.includes("countdownMs") && !game.includes("clockOffset"));
ok("les propositions sont bridées sous dix messages par seconde", /PROPOSAL_INTERVAL_MS\s*=\s*120/.test(game));
ok("les quatre parcours sont sélectionnables et la version persistée a changé", game.includes('STATE_VERSION = 2') && game.includes("countryStreak") && game.includes("pinpointSoloDesc") && game.includes("MULTI_COUNTRY_ROUNDS") && game.includes("MAX_PLAYERS"));
ok("le solo ne pollue jamais les compteurs victoire/défaite", /state\?\.phase !== "finished" \|\| isSolo\(state\)/.test(game));
// 2026-12-22 (W-02) : plus de bloc noir posé sur l'image. L'iframe dépasse le
// cadre par le haut de --ot-google-crop et .ot-root coupe : l'adresse n'est pas
// recouverte, elle est hors du cadre. Le cartouche occupe les pixels 10 à 66 du
// haut de l'iframe (lu dans l'iframe) ; la hauteur rendue en plus garde le
// logo et les crédits, qui sont en BAS, dans le cadre.
const googleCrop = +(/\.ot-arena\{[^}]*--ot-google-crop:(\d+)px/.exec(css)?.[1] || 0);
ok("W-02 — l'adresse Google est rognée hors du cadre, dans TOUS les modes, sans aucun masque posé sur l'image", googleCrop >= 72 && /\.ot-sv\{[^}]*top:calc\(-1 \* var\(--ot-google-crop,96px\)\)/.test(css) && /\.ot-root\{[^}]*overflow:hidden/.test(css) && !css.includes("ot-google-place-mask") && !game.includes("ot-google-place-mask"), `${googleCrop} px rognés, cartouche jusqu'à 66`);
ok("W-02 — l'iframe regagne en hauteur ce qu'elle perd en haut : logo et crédits Google restent au bas du cadre", /\.ot-sv\{[^}]*height:calc\(100% \+ var\(--ot-google-crop,96px\)\)/.test(css) && !/\.ot-sv\{[^}]*(inset:|bottom:)/.test(css));
ok("le signalement de panorama passe par le thème du jeu, jamais par un window.confirm natif", !game.includes("window.confirm") && game.includes("reportArmed"));
ok("Pinpoint exige WebGL avant de pouvoir lancer la partie, pas seulement la clé Maps", game.includes("function supportsWebGL") && /disabled=\{!hasEmbedKey \|\| !state\.seats\.length \|\| \(draftConfig\.mode === "pinpoint" && !hasWebGL\)\}/.test(game));
ok("la carte de réponse se rétracte sans perdre son composant et le vrai point porte une épingle avec drapeau séparé", game.includes('mapOpen ? "open" : "collapsed"') && game.includes('className="ot-map-peek"') && game.includes("countryFlag(revealTarget?.country)") && map.includes("countryFlag(reveal.target.country)") && map.includes('kind === "target"') && map.includes('flag.className = "ot-map-target-flag"') && /\.ot-map-marker\.target\{[^}]*width:58px/.test(css) && /\.ot-map-target-flag\{/.test(css));
ok("Google reçoit un pano ou une coordonnée de repli, une orientation, sans clé copiée", frame.includes('params.set("pano", location.panoId)') && frame.includes('params.set("location", ') && frame.includes('heading: String(location.heading)') && frame.includes('referrerPolicy="strict-origin-when-cross-origin"') && frame.includes('process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY') && !/AIza[0-9A-Za-z_-]{30,}/.test(frame));
ok("la carte détaillée utilise l'OpenStreetMap US Tileservice sans clé et garde les interactions fluides", mapStyle.includes("tiles.openstreetmap.us") && map.includes("new AttributionControl") && map.includes("setWheelZoomRate") && map.includes("setZoomRate") && !/api[_-]?key|access[_-]?token/i.test(map));
ok("le style est vectoriel (OpenMapTiles), avec attribution OSM+OpenStreetMap US+Americana documentée, et les panneaux routiers portent le vrai code couleur par pays via Americana (CC0)", mapStyle.includes('type: "vector"') && mapStyle.includes("GUESS_MAP_ATTRIBUTION") && notice.includes("OpenStreetMap US Tileservice") && notice.includes("OpenStreetMap Americana") && /CC0-1\.0/.test(notice) && shieldLayerSrc.includes("route_") && map.includes("ShieldRenderer") && map.includes("shields.json"));
// 2026-09-11 (rythme des tours) : les props GuessMap passent maintenant par
// un objet JS (mapProps, vers MapPortal), plus des attributs JSX littéraux —
// même donnée, autre syntaxe. Voir plus bas pour les contrôles de la carte
// persistante elle-même.
ok("le pin de réponse et les pins de révélation portent les mascottes Arcardi", game.includes("avatar: mySeat?.avatar") && game.includes("seats: state.seats") && map.includes('seat?.avatar || "🧭"'));
ok("le temps de round configurable pilote l'échéance hôte partagée", /roundSeconds:\s*\[20,\s*300\]/.test(fs.readFileSync(path.join(ROOT, "components", "ousthat", "rules.js"), "utf8")) && game.includes("current.config.roundSeconds * 1000") && game.includes("remainingMs"));
ok("la provenance reste bornée à la dernière révision MIT", notice.includes("ef88928c03a70d77ce5a1c86fddf74814ff67fc7") && /PolyForm\s+Noncommercial/.test(notice) && notice.includes("No code or data introduced after"));

section("carte vectorielle et panneaux routiers (2026-09-07)");
const shieldDefsPath = path.join(ROOT, "public", "ousthat", "shields", "shields.json");
const shieldDefs = JSON.parse(fs.readFileSync(shieldDefsPath, "utf8"));
ok("les frontières, le fond de carte et les libellés pays/capitale/ville/route sont dans le style, pas dans une closure de rendu", /"source-layer":\s*"boundary"/.test(mapStyle) && /"source-layer":\s*"place"/.test(mapStyle) && mapStyle.includes('"class"], "country"') && mapStyle.includes('["get", "capital"], 2') && /"source-layer":\s*"transportation_name"/.test(mapStyle) && ["motorway", "trunk", "primary", "secondary", "tertiary"].every((cls) => mapStyle.includes(`"${cls}"`)));
ok("le générateur de panneaux lit jusqu'à 8 itinéraires concurrents par tronçon (route_1_… à route_8_…) et jamais un réseau de randonnée/cyclisme", shieldLayerSrc.includes("route_${routeIndex}") && shieldLayerSrc.includes("MAX_CONCURRENT_ROUTES = 8") && /\[lrni\]\[chimpw\]n/.test(shieldLayerSrc));
ok("la table de panneaux vendorisée (CC0, Americana) couvre au moins la France et les USA nativement", !!shieldDefs.networks["FR:A-road"] && !!shieldDefs.networks["US:I"] && !!shieldDefs.networks.default);
ok("la route de voïvodie polonaise (pl:regional, l'exemple donné par Guillaume : jaune sur noir) a été ajoutée à la main, Americana ne la couvrant pas encore", shieldDefs.networks["pl:regional"]?.textColor === "black" && /^#f/i.test(shieldDefs.networks["pl:regional"]?.shapeBlank?.params?.fillColor || ""));
ok("les sprites de panneaux vides (1x et 2x) sont bien vendorisés à côté de la table", ["sprite.json", "sprite.png", "sprite@2x.json", "sprite@2x.png"].every((f) => fs.existsSync(path.join(ROOT, "public", "ousthat", "shields", f))));
ok("ni la carte de guessing ni le vol de révélation n'attendent \"load\" (le monde entier en tuiles vectorielles) — les deux passent par whenStyleReady", map.includes("whenStyleReady(map, () => setMapReady(true));") && map.includes("whenStyleReady(map, drawReveal);") && !map.includes('map.once("load"'));
ok("survoler le dock de carte l'ouvre (retour de Guillaume), le clic sur le rond reste le repli tactile", game.includes('onMouseEnter={() => setMapOpen(true)}') && game.includes('className="ot-map-peek"'));

section("durée de manche Illimitée (2026-09-07) — branchements");
ok("le début de manche part sans échéance quand la durée est illimitée", game.includes("isUnlimitedRound(current.config)"));
ok("l'hôte dispose d'un bouton pour terminer une manche illimitée bloquée (garde-fou AFK)", game.includes("c.endRound") && /isHost && state\.phase === "playing" && isUnlimitedRound\(state\.config\)/.test(game) && game.includes("hostResolve(state.roundId)"));
ok("le réglage de durée devient un curseur qui va jusqu'à Illimité, plutôt qu'un champ nu", game.includes("ROUND_DURATION_INFINITE_SLOT") && game.includes('type="range"') && game.includes("RoundDurationField"));
ok("le HUD affiche ∞ en manche illimitée au lieu d'un compte à rebours trompeur", /isUnlimitedRound\(state\.config\) && !state\.finalDeadline \? "∞"/.test(game));
// 2026-09-11 : en duel (2 joueurs actifs), la première validation arme 10 s
// fixes même en durée illimitée (voir DUEL_FINAL_SECONDS) — le HUD bascule
// alors de "∞" au compte à rebours réel, plutôt que de mentir sur l'illimité.
ok("un duel illimité arme un délai final fixe, jamais les parties à 3+", R.DUEL_FINAL_SECONDS === 10 && game.includes("isDuel && current.deadline === null") && game.includes("now + DUEL_FINAL_SECONDS * 1000") && game.includes("isDuel ? DUEL_FINAL_SECONDS : current.config.finalSeconds"));
// B7 (audit 2026-09-19) : l'intention reste « le réglage dit ce que l'hôte
// fait ». À deux sièges, l'hôte applique toujours DUEL_FINAL_SECONDS : plus de
// champ, une valeur fixe. À 3+, le champ reste et se grise en illimité ; son
// aide mentionne les deux joueurs restants en Pinpoint (seul mode où l'on est
// éliminé), l'ancienne aide reste vraie en mode Pays.
ok("le délai final dit ce que l'hôte fait : ligne fixe de 10 s à deux, champ grisé à 3+ en illimité avec l'exception des deux derniers en Pinpoint", /state\.seats\.length === 2\s*\?\s*<div className="ot-field ot-field-fixed"><span>\{c\.finalTime\}<\/span><strong>\{c\.duelFinalTime\(DUEL_FINAL_SECONDS\)\}<\/strong><\/div>/.test(game) && game.includes("dimmed={isUnlimitedRound(draftConfig)}") && game.includes('hint={isUnlimitedRound(draftConfig) ? (draftConfig.mode === "pinpoint" ? c.finalTimeLastTwoHint(DUEL_FINAL_SECONDS) : c.finalTimeDisabledHint) : ""}'));

section("audit 2026-09-06 — adresse Google, lieu passé et cartes");
ok("l'iframe Street View n'a plus allowFullScreen et sort de la navigation Tab", !/^\s*allowFullScreen\b/m.test(frame) && /tabIndex=\{-1\}/.test(frame));
ok("le bouton « passer ce lieu » vit aussi pendant preparing/countdown, pas seulement playing", game.includes('const canAskSkip = myPlaying && (state.phase === "playing" || preparing);') && game.includes('{canAskSkip && <button className={"ot-skip"'));
ok("le signalement passe par la règle pure canVoidLocation (rules.js), pas par une comparaison locale dupliquée", game.includes("canVoidLocation({") && game.includes("limit: currentLimit(current)") && !game.includes("now <= currentLimit(current)"));
ok("un tirage vide (mode Pays × carte sans pays) est refusé côté hôte ET annoncé côté client", game.includes("if (!order.length) return;") && game.includes("c.noLocationsForMap"));
ok("le setup affiche un sélecteur de carte et envoie mapId au lancement", game.includes("ot-map-picker") && game.includes("MAPS.map((map)") && game.includes("mapId: map.id") && /sendRequest\("start",\s*\{\s*config:\s*checked\.value\s*\}\)/.test(game));
ok("start() passe mapId à locationOrder côté hôte, la revanche aussi", /locationOrder\(matchId, checked\.value\.mode, checked\.value\.mapId\)/.test(game) && /locationOrder\(matchId, current\.config\.mode, current\.config\.mapId\)/.test(game));
ok("un téléphone en paysage (court, quelle que soit sa largeur) reçoit son propre resserrement", /@media \(max-height:500px\)\{[\s\S]{0,400}\.ot-map-dock\.open/.test(css));
// 2026-09-11 : la classe "ready" ne passe plus par le className React (voir
// l'audit du jour, §GuessMap) — un className recalculé à chaque rendu efface
// tout ce que MapLibre pose lui-même sur le même nœud, dont "maplibregl-map".
ok("le canevas MapLibre se fond en fondu plutôt que de flasher en blanc", /\.ot-map-canvas \.maplibregl-canvas\{ opacity:0/.test(css) && map.includes("whenStyleReady(map, () => setMapReady(true))") && map.includes('classList.toggle("ready", mapReady)'));

section("audit 2026-09-06 (suite) — sensibilité, transitions, plein écran, fin de partie");
ok("le zoom de la carte de réponse a été rendu plus sensible qu'avant (diviseurs abaissés)", /setWheelZoomRate\(1 \/ (\d+)\)/.exec(map)?.[1] < 450 && /setZoomRate\(1 \/ (\d+)\)/.exec(map)?.[1] < 100);
ok("le voile de préparation reste monté et fond en sortie au lieu de se démonter net", game.includes('"ot-panorama-cover" + (preparing ? "" : " hidden")') && /\.ot-panorama-cover\.hidden\{ opacity:0/.test(css));
ok("le dock de révélation manche par manche a une entrée animée à chaque remontage", /\.ot-reveal-dock\{[^}]*animation:otRevealIn/.test(css));
// Le plein écran DOIT passer par ot-arena (masque + HUD en descendants,
// visibles même promus), jamais par l'iframe (Google y promeut SON contenu
// seul dans le calque plein écran, hors de portée d'un masque posé en frère).
ok("le plein écran est piloté par Arcardi sur l'arène, pas délégué à l'iframe Google", game.includes("arenaRef.current?.requestFullscreen") && !/^\s*allowFullScreen\b/m.test(frame));
// Trouvé EN JOUANT (2026-09-06) : un contexte qui refuse le plein écran peut
// lever un TypeError SYNCHRONE ("Permissions check failed"), pas seulement
// rejeter une promesse — sans garde, ça cassait tout le jeu pour un bouton
// de confort. Les deux formes d'échec doivent être couvertes.
ok("le bouton plein écran ne peut pas planter le jeu si l'API est refusée (try/catch + .catch())", /const toggleFullscreen = useCallback\(\(\) => \{\s*try \{[\s\S]{0,300}\} catch \(error\) \{/.test(game) && game.includes("requestFullscreen?.()?.catch(() => {})"));
ok("la fin de partie s'incruste sur le dernier panorama au lieu d'une page séparée", !game.includes('if (state.phase === "finished") {') && /state\.phase === "finished" && <FinishedDock/.test(game) && game.includes('"ot-finished-overlay"'));
// 2026-09-19 (B2) : revealTarget ne passe plus par FinishedDock — il ne servait
// qu'à la pastille « Lieu réel », qui vit désormais dans le portail. L'intention
// du contrôle (location de repli + requêtes existantes) est inchangée.
ok("FinishedDock reçoit bien location (pays de repli) et déclenche next/lobby via les requêtes existantes", /<FinishedDock state=\{state\} result=\{state\.result\} mode=\{mode\} solo=\{solo\} lang=\{lang\} c=\{c\} location=\{location\}/.test(game) && game.includes('onRematch={() => sendRequest("rematch")}'));

section("audit 2026-09-11 — typographie de l'écran de réglages, coordonnées, signalement illimité");
// L'audit demandait de retirer "le texte technique sur l'iframe et les
// coordonnées à cinq décimales" de l'écran de jeu : le lat/lng brut du
// marqueur de réponse ne s'affiche plus, remplacé par un état humain.
ok("le marqueur de réponse n'affiche plus ses coordonnées décimales brutes", !game.includes("draft.lat.toFixed(5)") && !game.includes("draft.lng.toFixed(5)") && game.includes("draft ? c.markerPlaced : c.noMarker"));
// "Prioriser mode/carte/Jouer et ranger les multiplicateurs dans un volet" :
// les trois champs multiplicateurs (bascule + deux réglages) sont sortis de
// la grille .ot-settings visible par défaut, dans un volet qui se replie —
// jamais ouvert d'entrée, sauf pour ne pas cacher une valeur hors bornes.
ok("les réglages de multiplicateurs vivent dans un volet replié par défaut, jamais caché en cas d'erreur", game.includes('className={"ot-advanced" + (advancedVisible ? " open" : "")}') && game.includes('const advancedVisible = advancedOpen || configErrors.includes("multiplierStartRound") || configErrors.includes("multiplierIncrement")'));
ok("le volet avancé encadre bien la bascule multiplicateurs et ses deux réglages conditionnels, rien de plus", /ot-advanced-toggle[\s\S]{0,600}ot-toggle-field[\s\S]{0,400}firstBoost[\s\S]{0,400}increment/.test(game));
// Typographie : Outfit avait d'abord remplacé Space Mono sur l'écran de
// réglages SEUL (2026-09-11) ; le 2026-09-12 l'harmonisation a gagné le
// reste du jeu (.ot-root lui-même passe à Outfit) — seul le chrono
// (.ot-round-clock) reste épinglé en Space Mono, sur demande explicite de
// Guillaume ("touche pas au décompte, il est bien").
ok("le jeu entier passe à Outfit ; seul le chrono (.ot-round-clock) garde Space Mono, intact", /\.ot-root\{[^}]*font-family:'Outfit'/.test(css) && /\.ot-round-clock\{[^}]*font-family:'Space Mono'/.test(css));
ok("le titre de l'écran de réglages perd sa lueur cyan décorative", !/\.ot-setup-card>h1\{[^}]*text-shadow/.test(css));

section("audit 2026-09-11 — rythme des tours (carte persistante, préchargement, pause)");
// toggleTransitionPause (rules.js) : pure, donc jouée ici sans composant.
const pausedAt3s = R.toggleTransitionPause({ phase: "countdown", countdownAt: 8000, transitionPaused: false }, 5000);
ok("mettre en pause fige une DURÉE restante et efface l'échéance, jamais l'inverse", pausedAt3s.transitionPaused === true && pausedAt3s.countdownAt === null && pausedAt3s.pausedCountdownMs === 3000);
const resumed = R.toggleTransitionPause({ phase: "countdown", countdownAt: null, transitionPaused: true, pausedCountdownMs: 3000 }, 20000);
ok("reprendre pose une échéance FRAÎCHE (now + durée figée), jamais l'ancienne horloge", resumed.transitionPaused === false && resumed.countdownAt === 23000 && resumed.pausedCountdownMs === null);
const preparingState = { phase: "preparing", transitionPaused: false };
const playingState = { phase: "playing", transitionPaused: false };
ok("hors de la phase countdown, la bascule est un no-op explicite (même référence, rien à diffuser)", R.toggleTransitionPause(preparingState, 1000) === preparingState && R.toggleTransitionPause(playingState, 1000) === playingState);
ok("une pause sans countdownAt connu (cas limite) retombe sur la durée par défaut du décompte", R.toggleTransitionPause({ phase: "countdown", countdownAt: null, transitionPaused: false }, 1000).pausedCountdownMs === R.COUNTDOWN_MS);
ok("resetForRematch ne démarre jamais une revanche déjà en pause", R.resetForRematch({ config: R.DEFAULT_CONFIG, teams, transitionPaused: true, pausedCountdownMs: 1200 }, ["a"], "m3").transitionPaused === false);

// Une seule carte : plus aucun <GuessMap> direct dans le composant de jeu,
// un seul point de montage via le portail, trois ancres distinctes (une par
// habillage visuel) pour qu'il sache où s'afficher selon la phase.
ok("OusThatGame ne monte plus GuessMap directement : tout passe par un seul MapPortal", !/<GuessMap[\s/]/.test(game) && game.includes('import MapPortal from "./MapPortal"') && (game.match(/<MapPortal\b/g) || []).length === 1);
ok("trois ancres distinctes (jeu, révélation, fin) désignent où la carte persistante s'affiche selon la phase", game.includes("playMapAnchorRef") && game.includes("revealMapAnchorRef") && game.includes("finishedMapAnchorRef") && game.includes('ref={playMapAnchorRef} className="ot-map-canvas"') && game.includes("mapAnchorRef={revealMapAnchorRef}") && game.includes("mapAnchorRef={finishedMapAnchorRef}"));
ok("le portail ne s'active qu'en Pinpoint, playing/reveal/finished — jamais en country ni pendant la transition", /const mapActive = mode === "pinpoint" && \(state\.phase === "playing" \|\| state\.phase === "reveal" \|\| state\.phase === "finished"\)/.test(game));
ok("le portail mesure l'ancre à chaque image (measure, pas un calcul CSS statique) et respecte un dock replié (visibility:hidden garde ses dimensions, contrairement à display:none)", portal.includes("requestAnimationFrame(sync)") && portal.includes("getBoundingClientRect()") && portal.includes('getComputedStyle(anchor).visibility === "hidden"'));
ok("hors ancre active, la carte est parquée hors écran plutôt que démontée (elle garde son contexte WebGL et son pan/zoom)", portal.includes('container.style.left = "-99999px"') && !/if \(!active\)[\s\S]{0,40}return null/.test(portal));
// 2026-09-19 (B1) : le rappel du ResizeObserver fait toujours map.resize(),
// puis recadre une révélation affichée — même intention, une ligne de plus.
ok("GuessMap n'a plus besoin d'un prop expanded : un ResizeObserver réagit à n'importe quelle cause de redimensionnement du portail", !/function GuessMap\(\{[^}]*\bexpanded\b/.test(map) && /new ResizeObserver\(\(\) => \{\s*map\.resize\(\);/.test(map) && map.includes("resizeObserver.observe(rootRef.current)") && map.includes("resizeObserver.disconnect()"));

// Préchargement pendant la révélation : déduit sans requête réseau, jamais
// pour un signalement de lieu (tirage imprévisible côté client).
// 2026-12-22 (W-04) : vaut aussi pour le mode Pays, dont le panorama se recharge
// tout autant ; l'ancien contrôle tenait la restriction à Pinpoint.
ok("le lieu suivant se déduit pendant reveal uniquement, jamais si la partie est terminée", /state\.phase !== "reveal" \|\| state\.matchComplete\) return null;/.test(game));
ok("W-04 — le panorama suivant charge PLEIN CADRE et invisible (jamais 1×1 px hors écran : Chrome n'y télécharge aucune tuile)", /\.ot-sv\.preload\{[^}]*opacity:0/.test(css) && !/\.ot-sv\.preload\{[^}]*(width|height|left|top|display|visibility|position):?/.test(css) && !css.includes(".ot-sv-preload") && frame.includes("aria-hidden={preload || undefined}"));
ok("W-04 — l'iframe préchargée DEVIENT celle de la manche : une seule liste, une clé par manche, aucun second montage", (game.match(/<StreetViewFrame\b/g) || []).length === 1 && game.includes("{panoramas.map((panorama) => <StreetViewFrame key={panorama.roundId}") && game.includes("nextPredicted && { ...nextPredicted, preload: true }"));
ok("l'accusé de préchargement réutilise panorama_loaded (aucun protocole réseau nouveau) et se rattrape dès que la manche prédite devient réelle", game.includes('sendRequest("panorama_loaded", { roundId })') && game.includes('sendRequest("panorama_loaded", { roundId: state.roundId })') && game.includes("if (readyRoundIdRef.current !== state.roundId) return;"));

// Pause : hôte seul, uniquement pendant countdown (jamais preparing, qui n'a
// pas d'horloge visible), et l'affichage figé relit l'état diffusé plutôt
// que de comparer une horloge locale à un stock déjà expiré.
ok("le décompte ne se met en pause que côté hôte, jamais un invité", /request\.kind === "toggle_pause" && request\.from === room\.host_id/.test(game));
ok("togglePause est appliqué via la règle pure de rules.js (importée), pas une comparaison locale dupliquée", game.includes("toggleTransitionPause(current, now)") && /import \{[\s\S]{0,600}\btoggleTransitionPause\b[\s\S]{0,600}\} from "\.\/rules"/.test(game));
ok("l'affichage du décompte en pause relit la durée diffusée (pausedCountdownMs), jamais le tick local basé sur une horloge", /state\.transitionPaused\s*\n?\s*\? Math\.max\(1, Math\.ceil\(\(state\.pausedCountdownMs \?\? COUNTDOWN_MS\) \/ 1000\)\)/.test(game));
ok("countdownMs reconstruit correctement une pause (null, jamais 0 par Number(null))", game.includes('typeof transport.countdownMs === "number" ? transport.countdownMs : NaN') && game.includes("setLocalCountdown(Number.isFinite(remaining) ? Date.now() + Math.max(0, remaining) : null)"));

section("audit 2026-09-11 — urgence/résultats (face-à-face, chrono central, son, pastille personnelle)");
// Direction tranchée par Guillaume dans le bloc ⏭️ REPRISE de CLAUDE.md,
// livrée 2026-09-12 : adversaires face à face au lieu des deux à gauche,
// chrono au centre, message nommé au lieu de l'alerte générique, son
// discret réglable, pastille repliée qui garde MON résultat.
ok("le duel (exactement deux sièges) retrouve le HUD face-à-face, jamais .ot-hud-many", game.includes("const isDuelLayout = state.seats.length === 2") && game.includes('"ot-hud" + (isDuelLayout ? "" : " ot-hud-many")') && game.includes("renderPlayerBadge(state.seats[0], 0)") && game.includes("renderPlayerBadge(state.seats[1], 1)"));
ok("le chrono est un seul nœud partagé entre les deux mises en page, jamais dupliqué", (game.match(/const roundClock = \(/g) || []).length === 1);
ok("les parties à 3+ gardent le roster horizontal existant, inchangé", game.includes('<div className="ot-player-strip">{state.seats.map((seat, index) => renderPlayerBadge(seat, index))}</div>'));
ok("l'alerte d'urgence nomme le premier joueur et affiche le vrai compte à rebours, plus une phrase générique figée", game.includes("const firstConfirmedSeat = state.seats.find((seat) => seat.id === state.firstConfirmedBy)") && game.includes("c.playerAnsweredAlert(firstConfirmedSeat?.username || c.opponent, seconds)") && !game.includes("c.firstLocked") && !stringsSrc.includes("firstLocked"));
ok("le texte nommé existe dans les deux langues, comme une vraie fonction de gabarit", /fr:\s*\{[\s\S]*?playerAnsweredAlert:\s*\(name, seconds\)\s*=>/.test(stringsSrc) && /en:\s*\{[\s\S]*?playerAnsweredAlert:\s*\(name, seconds\)\s*=>/.test(stringsSrc));
// result?.players?.[0] reste légitime ailleurs (ot-score-burst, solo
// uniquement : le seul siège EST moi) — seule la pastille repliée, commune
// aux deux joueurs d'un duel, avait le bogue nommé par l'audit.
ok("la pastille repliée de la révélation garde MON résultat (myId), jamais players[0] en dur", game.includes("result?.players?.find((entry) => entry.playerId === myId) || result?.players?.[0]") && game.includes("myId={me.id}") && /<b>\{mode === "country" \? \(soloCorrect \? c\.correct : c\.wrong\) : formatNumber\(myResult\?\.score/.test(game));
ok("le son est une préférence par spectateur (localStorage), jamais un champ d'état partagé diffusé", game.includes('localStorage.getItem("ousthat-sound")') && game.includes('localStorage.setItem("ousthat-sound"') && !game.includes("soundOn:") && !/state\.\.\.[\s\S]{0,20}soundOn/.test(game));
ok("le bip ne sonne que pour qui doit se presser, jamais en solo, jamais deux fois pour la même échéance", game.includes("if (!soundOn || solo || !state?.finalDeadline) return;") && game.includes("if (pingedFinalDeadlineRef.current === state.finalDeadline) return;") && game.includes("if (state.firstConfirmedBy !== me.id) playPing();"));
ok("le bip est synthétisé (aucun fichier audio à livrer) et un échec de l'API reste silencieux, jamais bloquant", game.includes("window.AudioContext || window.webkitAudioContext") && /playPing = useCallback\(\(\) => \{\s*try \{/.test(game));
ok("le chrono garde sa police et son mécanisme : rien dans cette livraison ne touche pausedCountdownMs ni transitionPaused", /state\.transitionPaused\s*\n?\s*\? Math\.max\(1, Math\.ceil\(\(state\.pausedCountdownMs \?\? COUNTDOWN_MS\) \/ 1000\)\)/.test(game) && /\.ot-round-clock\{[^}]*font-family:'Space Mono'/.test(css));

section("audit 2026-09-19 — bogues B1 à B8 (reproduits en jeu, puis corrigés)");
// B6 — fonction PURE, jouée ici : « Devinez le pays » exige au moins deux pays
// dans le tirage Pays de la carte. L'attendu est recalculé ici depuis les
// données, indépendamment de countryModeAvailable.
const countryPoolSize = (m) => new Set(m.locations.filter((p) => C.COUNTRY_BY_CODE[p.country]).map((p) => p.country)).size;
ok("B6 — l'Australie (un seul pays) est refusée en mode Pays, Beautiful World acceptée", L.countryModeAvailable("australie") === false && L.countryModeAvailable("beautiful-world") === true, `${countryPoolSize(L.MAP_BY_ID.australie)} pays contre ${countryPoolSize(L.MAP_BY_ID["beautiful-world"])}`);
ok("B6 — pour chaque carte du registre, l'éligibilité vaut « au moins deux pays distincts dans son tirage Pays »", L.MAPS.every((m) => L.countryModeAvailable(m.id) === (countryPoolSize(m) >= 2)), L.MAPS.map((m) => `${m.id}:${L.countryModeAvailable(m.id)}`).join(" "));
ok("B6 — un id de carte inconnu suit le même repli que locationOrder (la carte par défaut)", L.countryModeAvailable("carte-imaginaire") === L.countryModeAvailable(R.DEFAULT_CONFIG.mapId));
ok("B6 — rules.js reste pur : il n'importe ni le catalogue ni le registre des cartes", !/from ["']\.\/(locations|maps|locationsData|mapData\.[a-z0-9-]+)["']/.test(fs.readFileSync(path.join(ROOT, "components", "ousthat", "rules.js"), "utf8")));
ok("B6 — l'écran de réglages grise ces cartes en mode Pays (raison FR/EN), et passer en mode Pays ramène à la carte par défaut", game.includes('const countryBlocked = draftConfig.mode === "country" && !countryModeAvailable(map.id);') && game.includes("disabled={countryBlocked}") && game.includes("countryBlocked ? c.mapCountryUnavailable") && game.includes('mode: "country", mapId: countryModeAvailable(old.mapId) ? old.mapId : DEFAULT_CONFIG.mapId') && typeof S.COPY.fr.mapCountryUnavailable === "string" && typeof S.COPY.en.mapCountryUnavailable === "string" && S.COPY.fr.mapCountryUnavailable !== S.COPY.en.mapCountryUnavailable);
ok("B6 — l'hôte refuse aussi la combinaison (défense en profondeur) et le client l'annonce avant d'envoyer", /request\.kind === "start"[\s\S]{0,700}if \(checked\.value\.mode === "country" && !countryModeAvailable\(checked\.value\.mapId\)\) return;/.test(game) && game.includes('if (checked.value.mode === "country" && !countryModeAvailable(checked.value.mapId)) { setNotice(c.mapCountryUnavailable); return; }'));
// B7 — les textes, lus dans le module et remplis avec la vraie constante.
// Appelés avec DUEL_FINAL_SECONDS ET avec une autre valeur : un texte figé sur
// « 10 » passait avec la seule constante (falsification du 2026-09-19).
const b7Values = [R.DUEL_FINAL_SECONDS, R.DUEL_FINAL_SECONDS + 3];
ok("B7 — la ligne fixe et la nouvelle aide existent dans les deux langues et affichent la valeur qu'on leur passe", b7Values.every((n) => S.COPY.fr.duelFinalTime(n) === `${n} s (duel)` && S.COPY.en.duelFinalTime(n) === `${n}s (duel)` && S.COPY.fr.finalTimeLastTwoHint(n) === `Sans effet en durée illimitée, sauf à deux joueurs restants : ${n} s` && S.COPY.en.finalTimeLastTwoHint(n).endsWith(`${n}s`)), `${S.COPY.fr.duelFinalTime(R.DUEL_FINAL_SECONDS)} · ${S.COPY.fr.finalTimeLastTwoHint(R.DUEL_FINAL_SECONDS)}`);
// B8 — tick rafraîchi à la réception, dans le même lot que les échéances.
ok("B8 — à la réception d'un décompte ou d'une manche, tick est rafraîchi AVANT les échéances locales, dans le même appel", /const applyIncoming = useCallback\(\(next, transport = \{\}\) => \{[\s\S]{0,1500}if \(next\.phase === "countdown" \|\| next\.phase === "playing"\) setTick\(Date\.now\(\)\);[\s\S]{0,1500}setLocalDeadline\([\s\S]{0,1500}setLocalCountdown\(/.test(game));
// B1 — recadrage au redimensionnement, cadrage sur la taille courante,
// portail posé avant le cadrage, révélation mémoïsée, marges.
ok("B1 — une révélation affichée est recadrée (duration:0) à chaque redimensionnement, jamais en plein vol ni après un geste du joueur", /new ResizeObserver\(\(\) => \{\s*map\.resize\(\);\s*refitReveal\(\);\s*\}\)/.test(map) && map.includes("if (!view || view.userMoved || map.isMoving()) return;") && map.includes("if (containerSizeKey(map) === view.fittedSize) return;") && map.includes("fitRevealView(map, view, 0);") && map.includes('map.on("moveend", refitReveal);') && /map\.on\("movestart", \(event\) => \{\s*if \(event\.originalEvent && revealViewRef\.current\) revealViewRef\.current\.userMoved = true;/.test(map));
ok("B1 — la révélation se cadre sur la taille COURANTE du conteneur (resize juste avant) et garde son vol animé", /map\.resize\(\);\s*const view = lines\.length/.test(map) && map.includes("fitRevealView(map, view, REVEAL_FLIGHT_MS);") && /const REVEAL_FLIGHT_MS = 1100;/.test(map));
ok("B1 — le portail se pose sur son ancre dès la mise en page (sync immédiat) et il est rendu APRÈS les docks, dont il lit les refs", portal.includes("useLayoutEffect(() => {") && /\n\s*sync\(\);\n\s*return \(\) => cancelAnimationFrame\(frame\);/.test(portal) && game.indexOf("<MapPortal") > game.indexOf("<RevealDock") && game.indexOf("<MapPortal") > game.indexOf("<FinishedDock"));
ok("B1 — la taille du portail vient de la mise en page de l'ancre (insensible au scale d'entrée du dock), centrée sur son rectangle visuel", portal.includes("const width = anchor.offsetWidth;") && portal.includes("const height = anchor.offsetHeight;") && portal.includes("rect.left + (rect.width - width) / 2") && portal.includes("rect.top + (rect.height - height) / 2"));
ok("B1 — l'objet reveal est mémoïsé sur la manche résolue et le résultat, plus recréé à chaque rendu", /const mapReveal = useMemo\([\s\S]{0,300}\[revealRoundKey, location, state\?\.result\]\)/.test(game) && game.includes("reveal: mapReveal") && !game.includes("reveal: { target: revealTarget"));
ok("B1 (c) — le cadrage réserve la colonne +/− (lue dans le DOM) et la hauteur de ce que le portail superpose", map.includes('container.querySelector(".maplibregl-ctrl-top-right")') && map.includes("right: REVEAL_MARGIN + (controls ? controls.offsetWidth : 0)") && map.includes("overlayBottom + PIN_ABOVE_ANCHOR + 6") && map.includes("padding: revealPadding(map)") && !/padding:\s*46\b/.test(map));
// B2 — la pastille dans le portail.
ok("B2 — la pastille « Lieu réel » vit dans le portail (overlay), plus dans l'ancre qu'il recouvre", portal.includes("overlay = null") && portal.includes("<GuessMap {...guessMapProps} />{overlay}") && /overlay=\{state\.phase === "playing" \? null : <span className="ot-actual-chip">\{countryFlag\(revealTarget\?\.country\)\} \{c\.actual\}<\/span>\}/.test(game) && !/className="ot-map-canvas" \/><span className="ot-actual-chip"/.test(game));
// B3 / B5 — pieds d'actions collants, marges lues dans LEUR variable.
ok("B3 — le pied d'actions de la révélation reste collé au bord du panneau, sur son fond, sous un fin séparateur", /\.ot-reveal-dock \.ot-reveal-actions\{[^}]*position:sticky; bottom:calc\(-1 \* var\(--ot-reveal-pad, 0px\)\)[^}]*border-top:1px solid[^}]*background:/.test(css) && /\.ot-reveal-dock\.open\{ --ot-reveal-pad:16px;[^}]*padding:var\(--ot-reveal-pad\)/.test(css));
ok("B5 — le pied d'actions des réglages reste collé au bas de l'écran à toutes les hauteurs ; la media query existante règle la même variable", /\.ot-setup-actions\{ position:sticky; bottom:calc\(-1 \* var\(--ot-setup-pad, 0px\)\)[^}]*background:/.test(css) && /\.ot-setup-root\{[^}]*--ot-setup-pad:clamp\(18px,4vw,46px\);[^}]*padding:var\(--ot-setup-pad\)/.test(css) && /@media \(max-height:780px\) and \(min-width:541px\)\{\s*\.ot-setup-root\{ --ot-setup-pad:10px;/.test(css) && css.includes(".ot-setup-root{ display:block; --ot-setup-pad:8px; }") && !/\.ot-setup-root\{[^}]*padding:(10|8)px/.test(css));
// B4 — l'urgence dans l'en-tête du dock, même texte, couleur du chrono.
const urgentClock = /\.ot-round-clock strong\.urgent\{ color:(#[0-9a-f]{3,6});/.exec(css)?.[1];
const urgentHead = /\.ot-map-head small\.urgent\{ color:(#[0-9a-f]{3,6}); \}/.exec(css)?.[1];
ok("B4 — dock ouvert ou agrandi, le délai s'affiche dans l'en-tête à la place de l'aide, dans la couleur « urgent » du chrono ; un seul texte pour la pastille et l'en-tête", game.includes("const finalAlertText = state.finalDeadline && state.firstConfirmedBy !== me.id && !locked") && game.includes('<small className={finalAlertText ? "urgent" : undefined}>') && game.includes("finalAlertText ? `⚡ ${finalAlertText}` : c.placeHint") && game.includes('{finalAlertText && <div className="ot-final-alert">⚡ {finalAlertText}</div>}') && !!urgentHead && urgentHead === urgentClock, `en-tête ${urgentHead} · chrono ${urgentClock}`);

section("audit 2026-12-22 — W-01 à W-05 : carrefours, cadrage, attribution, départ, lieu passé");
{
  // W-01 — le style réellement construit, pas son source.
  const layers = G.buildGuessMapStyle({ id: "ot-shields", type: "symbol" }).layers;
  const at = (id) => layers.findIndex((layer) => layer.id === id);
  const layer = (id) => layers[at(id)] || { minzoom: 99 };
  const big = ["tertiary", "secondary", "primary", "trunk", "motorway"];
  const lines = ["service", "minor", ...big];
  const from = (id) => layer(id).minzoom ?? 0;
  ok("W-01 — « Zoomez jusqu'au carrefour » est tenable : rues mineures, voies de service, piétonnes, sentiers et chemins sont tous dessinés au zoom 15", ["ot-road-fill-minor", "ot-road-fill-service", "ot-road-fill-pedestrian", "ot-road-path", "ot-road-track"].every((id) => from(id) <= 15), ["minor", "service"].map((c) => `${c} dès ${from(`ot-road-fill-${c}`)}`).join(" · "));
  ok("W-01 — les rues mineures portent leur nom au zoom 15, et bâtiments, parcs et noms de parcs sont là", from("ot-road-name-minor") <= 15 && JSON.stringify(layer("ot-road-name-minor").filter || []).includes("minor") && from("ot-building") <= 15 && from("ot-green") <= 15 && from("ot-park-name") <= 15);
  ok("W-01 — tous les contours passent AVANT tous les remplissages (sinon chaque croisement est barré d'un trait), et une avenue passe par-dessus sa ruelle", Math.max(...lines.map((c) => at(`ot-road-casing-${c}`))) < Math.min(...lines.map((c) => at(`ot-road-fill-${c}`))) && lines.every((c, i) => at(`ot-road-casing-${c}`) >= 0 && (!i || at(`ot-road-fill-${c}`) > at(`ot-road-fill-${lines[i - 1]}`))));
  const fresh = ["ot-green", "ot-building", "ot-pedestrian-area", "ot-road-path", "ot-road-track", "ot-road-casing-pedestrian", "ot-road-fill-pedestrian", "ot-road-casing-minor", "ot-road-fill-minor", "ot-road-casing-service", "ot-road-fill-service", "ot-road-name-minor", "ot-park-name"];
  ok("W-01 — aux petits zooms la carte reste celle d'avant : rien de neuf sous le zoom 11", fresh.every((id) => at(id) >= 0 && from(id) >= 11), `plus tôt : ${Math.min(...fresh.map(from))}`);
  ok("W-01 — les rues suivent l'échelle jusqu'au zoom 19 (un palier après 16), au lieu de rester un fil entre les immeubles", lines.every((c) => { const w = layer(`ot-road-fill-${c}`).paint?.["line-width"] || []; return w[w.length - 2] === 19 && w[w.length - 1] >= 2.5 * w[w.length - 3]; }));

  // W-03 — l'attribution.
  ok("W-03 — l'attribution naît repliée (MapLibre l'ouvre d'office sous 640 px de carte)", /function collapseAttribution\(map\) \{[\s\S]{0,400}classList\.add\("maplibregl-compact"\);[\s\S]{0,200}classList\.remove\("maplibregl-compact-show"\)/.test(map) && /\n\s*collapseAttribution\(map\);/.test(map));
  const luminance = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const linkColor = /\.maplibregl-ctrl\.maplibregl-ctrl-attrib a\{ color:(#[0-9a-f]{6});[^}]*text-decoration:underline/.exec(css)?.[1] || "#000000";
  const contrast = (luminance(linkColor) + 0.05) / (luminance("#050914") + 0.05);
  ok("W-03 — ses liens se lisent : soulignés, contraste ≥ 7 sur le fond sombre, par un sélecteur plus fort que celui de MapLibre", contrast >= 7 && /\.maplibregl-ctrl\.maplibregl-ctrl-attrib\{[^}]*background-color:rgba\(5,9,20,\.9\)/.test(css), `contraste ${contrast.toFixed(1)}`);
  ok("W-03 — la marge basse de la révélation compte la hauteur des crédits, et une réponse à l'autre bout du monde garde ses deux épingles au cadre", map.includes("bottom: Math.max(REVEAL_MARGIN, (credits ? credits.offsetHeight : 0) + PIN_BELOW_ANCHOR)") && /map\.setMinZoom\(0\);\s*if \(view\.bounds\) map\.fitBounds/.test(map));

  // W-04 — le départ. Mesures à froid : ouverture de l'iframe → image nette
  // après onLoad, à 20, 8, 4, 2 et 1,2 Mb/s (mandataire local, 2026-12-22).
  const measured = [[1900, 3800], [1400, 3300], [2900, 6600], [4100, 5600], [5200, 12200]];
  ok("W-04 — sur chacune des cinq connexions mesurées, l'image est nette avant que le chrono parte", measured.every(([opening, sharp]) => R.panoramaSettleMs(opening) + R.COUNTDOWN_MS >= sharp), measured.map(([o, n]) => `${(R.panoramaSettleMs(o) + R.COUNTDOWN_MS) / 1000} s pour ${n / 1000}`).join(" · "));
  ok("W-04 — l'attente reste bornée : jamais plus courte qu'avant, jamais sans fin, et une mesure absurde retombe sur le minimum", R.panoramaSettleMs(100) === R.PANORAMA_SETTLE_MIN_MS && R.PANORAMA_SETTLE_MIN_MS === 2500 && R.panoramaSettleMs(60000) === R.PANORAMA_SETTLE_MAX_MS && [NaN, -5, 0, undefined].every((v) => R.panoramaSettleMs(v) === R.PANORAMA_SETTLE_MIN_MS));
  ok("W-04 — chacun attend SON image avant d'accuser, et l'hôte lance le décompte dès le dernier accusé, sans délai à lui", /setTimeout\(\(\) => onReadyRef\.current\?\.\(roundId\), panoramaSettleMs\(performance\.now\(\) - openedAtRef\.current\)\)/.test(frame) && /expected\.every\(\(seat\) => state\.loaded\?\.\[seat\.id\]\)\) \{\s*hostTimerRef\.current = setTimeout\(\(\) => \{[\s\S]{0,800}?\n\s*\}, 0\);/.test(game) && !game.includes("PANORAMA_SETTLE"));

  // W-05 — passer un lieu mort.
  ok("W-05 — passer un lieu est arbitré par l'hôte, qui retient QUI l'a demandé ; une avancée normale ne garde aucun nom", /if \(request\.kind === "location_problem" && locationVoidable && request\.roundId === current\.roundId\) \{\s*emitState\(nextLocation\(current, false, request\.from\)\);/.test(game) && game.includes("function nextLocation(state, advanceRound, skippedBy = null)") && game.includes("emitState(nextLocation(current, true));"));
  ok("W-05 — une réponse verrouillée désactive le bouton AVANT le clic, avec sa raison (l'hôte refuserait en silence)", game.includes("disabled={skipTooLate}") && /const skipTooLate = state\.phase === "playing" && playingSeats\(state\)\.some\(\(seat\) => state\.answers\?\.\[seat\.id\]\?\.confirmed\)/.test(game) && /\.ot-skip:disabled\{/.test(css));
  const copies = [S.copyFor("fr"), S.copyFor("en")];
  ok("W-05 — bouton, confirmation, refus et note « X a passé le lieu » existent dans les deux langues", copies.every((c) => c.report && c.reportConfirm && c.reportConfirmHint && c.skipTooLate && c.skippedBy("Zoé").includes("Zoé")) && ["report", "reportConfirm", "reportConfirmHint", "skipTooLate"].every((k) => copies[0][k] !== copies[1][k]), copies.map((c) => c.report).join(" / "));
}

section("audit 2026-12-22 (suite) — W-07 : textes et mise en page");
{
  // Le banc ne voit pas l'écran : il tient les réglages mesurés en jeu aux
  // quatre tailles, pour qu'une retouche ne les défasse pas en silence.
  const start = css.indexOf("body.ousthat-active{");
  const sheet = css.slice(start, css.indexOf("FERME VALLÉE", start)).replace(/\/\*[\s\S]*?\*\//g, "");
  const has = (text) => sheet.includes(text);
  const small = [...sheet.matchAll(/([^{}]*)\{([^{}]*)\}/g)].flatMap(([, rule, body]) => [...body.matchAll(/font(?:-size)?:([^;}]*)/g)].flatMap(([, value]) => [...value.matchAll(/([\d.]+)px/g)].map(([, px]) => +px).filter((px) => px < 12).map((px) => `${rule.trim().slice(-40)} ${px}px`)));
  ok("W-07 — aucun corps de texte sous 12 px dans tout le bloc du jeu, et un <small> sans règle à lui ne retombe pas à 83 % de son parent", start > 0 && sheet.length > 40000 && !small.length && has(".ot-root small{ font-size:var(--ot-t-note); }"), small.slice(0, 4).join(" · "));
  const play = +(/--ot-t-play:([\d.]+)px/.exec(sheet)?.[1] || 0);
  ok("W-07 — ce qui se lit pendant le chrono tient en 14 px au moins, à toutes les tailles (une seule définition)", play >= 14 && (sheet.match(/--ot-t-play:/g) || []).length === 1 && [".ot-round-clock small", ".ot-player-copy small", ".ot-solo-track li b", ".ot-final-alert,.ot-locked-toast"].every((rule) => new RegExp(`${rule.replace(/\./g, "\\.")}\\{[^}]*font-size:var\\(--ot-t-play\\)`).test(sheet)), `${play} px`);
  const sizes = G.buildGuessMapStyle({ id: "ot-shields", type: "symbol" }).layers.filter((layer) => layer.layout?.["text-size"]).map((layer) => { const size = layer.layout["text-size"]; return Array.isArray(size) ? Math.min(...size.slice(3).filter((_, i) => i % 2)) : size; });
  ok("W-07 — sur la carte, aucun nom de rue, de ville ou de pays sous 12 px", sizes.length >= 6 && Math.min(...sizes) >= 12, `${sizes.length} couches, ${Math.min(...sizes)} px au moins`);
  ok("W-07 — carte de réponse, carte agrandie, révélation et pastilles se calent sur le bord bas de la barre, redéfini aux trois formats", (sheet.match(/--ot-hud-b:/g) || []).length === 3 && (sheet.match(/--ot-room:/g) || []).length === 3 && has("inset:calc(var(--ot-hud-b) + 8px)") && has("top:calc(var(--ot-hud-b) + 8px)") && has("min(760px,var(--ot-room))"));
  ok("W-07 — la barre solo montre la partie : cinq cases en Pinpoint, les derniers drapeaux trouvés en série, lus dans l'historique (rien de plus sur le réseau)", /function SoloTrack\([\s\S]{0,200}state\.history/.test(game) && game.includes("<SoloTrack") && game.includes("STREAK_FLAGS_SHOWN = 6") && has(".ot-hud.ot-hud-solo{"));
  ok("W-07 — le coin des commandes s'efface sous un panneau qui le couvrirait : Pays, carte agrandie, révélation", [".ot-country-picker.open", ".ot-map-dock.open.expanded", ".ot-reveal-dock.open"].every((panel) => new RegExp(`\\.ot-arena:has\\(${panel.replace(/\./g, "\\.")}\\) \\.ot-corner-actions\\{ opacity:0; pointer-events:none;`).test(sheet)));
  ok("W-07 — la carte vit dans <body> : c'est elle qui se coupe au bord du panneau qui défile, qui ne peut pas le faire", portal.includes('closest(".ot-reveal-dock, .ot-reveal-root")') && portal.includes("container.style.clipPath = "));
  ok("W-07 — les nombres suivent la langue du JEU, pas celle du navigateur (« 5,183 HP », « 5 183 PV »)", !/toLocaleString\(\)/.test(game) && S.copyFor("fr").hpShort === "PV" && S.copyFor("en").hpShort === "HP");
}

section("lieu retiré du tirage (2026-12-27)");
{
  // gg-0352 : panorama noir. Les coordonnées sont tenues ici parce qu'un
  // réimport renumérote les lieux : l'id pourrait alors désigner un autre.
  const dead = L.LOCATION_BY_ID["gg-0352"];
  ok("gg-0352 est toujours le panorama noir désigné, et reste au catalogue (une partie sauvegardée peut le nommer)", L.RETIRED_LOCATION_IDS.includes("gg-0352") && dead?.lat === 41.6440112 && dead?.lng === 80.6864348);
  const seeds = Array.from({ length: 300 }, (_, i) => `retrait-${i}`);
  ok("il n'est tiré dans aucun des deux modes, sur 300 graines", seeds.every((seed) => ["pinpoint", "country"].every((m) => !L.locationOrder(seed, m).includes("gg-0352"))));
  // « Sans casser les parties à deux » : la position est diffusée, pas l'ordre.
  // Retirer un lieu ne doit donc déplacer aucun autre.
  const before = ["a", "b", "c", "d", "e"];
  const after = L.withoutRetired(before, ["b"]);
  ok("retirer un lieu ne change que SA position (le dernier la prend) : deux onglets de versions différentes voient les mêmes lieux partout ailleurs", JSON.stringify(after) === JSON.stringify(["a", "e", "c", "d"]) && JSON.stringify(before) === JSON.stringify(["a", "b", "c", "d", "e"]), after.join(""));
  ok("retirer le dernier, plusieurs, ou un absent reste juste", L.withoutRetired(before, ["e"]).join("") === "abcd" && L.withoutRetired(before, ["b", "e"]).join("") === "adc" && L.withoutRetired(before, ["z"]).join("") === "abcde");
  // La preuve par le tirage lui-même : le même module sans aucun retrait sert
  // de témoin, c'est-à-dire ce que calcule un onglet resté sur l'ancienne version.
  const withoutList = locationsSrc.replace('Object.freeze(["gg-0352"])', "Object.freeze([])");
  fs.writeFileSync(path.join(tmp, "locations-temoin.mjs"), withoutList);
  const Old = await import(pathToFileURL(path.join(tmp, "locations-temoin.mjs")).href);
  const drifts = seeds.map((seed) => {
    const old = Old.locationOrder(seed), now = L.locationOrder(seed);
    const changed = now.flatMap((id, i) => (id === old[i] ? [] : [i]));
    return now.length === old.length - 1 && changed.every((i) => old[i] === "gg-0352") ? changed.length : Infinity;
  });
  ok("contre un onglet d'avant le retrait, chaque tirage ne diffère qu'à la place qu'occupait gg-0352", withoutList !== locationsSrc && drifts.every((n) => n <= 1) && drifts.some((n) => n === 1), `${seeds.length} graines, ${Math.max(...drifts)} place au plus`);
  ok("le réglage de carte annonce le nombre de lieux réellement tirables", playable === defaultMapLocations.length - 1 && fs.readFileSync(path.join(ROOT, "components", "ousthat", "OusThatGame.js"), "utf8").includes("playableCount(map).toLocaleString("));
}

section("pays des lieux contre leurs coordonnées (2026-12-27)");
{
  // 22 lieux de Norvège, d'Islande, d'Alaska et de Finlande disaient « RU » :
  // le script d'import testait les frontières sans dérouler les anneaux qui
  // traversent l'antiméridien. Ce contrôle refait le test sur les frontières
  // Natural Earth au 1:10 000 000, anneaux déroulés.
  const require = createRequire(path.join(ROOT, "package.json"));
  const topology = require("world-atlas/countries-10m.json");
  const isoCountries = require("i18n-iso-countries");
  const features = require("topojson-client").feature(topology, topology.objects.countries).features;
  // Les côtes au 1:10 000 000 laissent jusqu'à 1,7 km « en mer » des points
  // bien placés ; la plus petite des 22 erreurs était à 39 km.
  const TOLERANCE_KM = 3, KM_PER_DEGREE = 111.195;
  const edgesByCountry = new Map();
  for (const f of features) {
    const code = isoCountries.numericToAlpha2(f.id);
    if (!code) continue;
    if (!edgesByCountry.has(code)) edgesByCountry.set(code, new Map());
    const bands = edgesByCountry.get(code);
    for (const rings of f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) {
      for (const ring of rings) {
        let previous = ring[0][0];
        const line = ring.map(([x, y]) => { while (x - previous > 180) x -= 360; while (x - previous < -180) x += 360; previous = x; return [x, y]; });
        for (let i = 1; i < line.length; i++) {
          const edge = [...line[i - 1], ...line[i]];
          for (let band = Math.floor(Math.min(edge[1], edge[3]) * 10); band <= Math.floor(Math.max(edge[1], edge[3]) * 10); band++) {
            if (!bands.has(band)) bands.set(band, []);
            bands.get(band).push(edge);
          }
        }
      }
    }
  }
  const inCountry = ({ lat, lng }, bands) => [lng, lng - 360, lng + 360].some((x) => (bands.get(Math.floor(lat * 10)) || []).reduce((inside, [ax, ay, bx, by]) => ((ay > lat) !== (by > lat) && x < ((bx - ax) * (lat - ay)) / (by - ay) + ax ? !inside : inside), false));
  const nearCountry = ({ lat, lng }, bands) => {
    const scale = Math.cos(lat * Math.PI / 180), reach = TOLERANCE_KM / KM_PER_DEGREE;
    const east = (x) => ((((x - lng) % 360) + 540) % 360 - 180) * scale * KM_PER_DEGREE;
    for (let band = Math.floor((lat - reach) * 10); band <= Math.floor((lat + reach) * 10); band++) {
      for (const [x1, y1, x2, y2] of bands.get(band) || []) {
        const ax = east(x1), ay = (y1 - lat) * KM_PER_DEGREE, dx = east(x2) - ax, dy = (y2 - y1) * KM_PER_DEGREE;
        const length = dx * dx + dy * dy, t = length ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / length)) : 0;
        if (Math.hypot(ax + t * dx, ay + t * dy) <= TOLERANCE_KM) return true;
      }
    }
    return false;
  };
  // L'Antarctique fait le tour du pôle : une latitude suffit.
  const wellPlaced = (place) => {
    if (place.country === "AQ") return place.lat < -60;
    const bands = edgesByCountry.get(place.country);
    return !!bands && (inCountry(place, bands) || nearCountry(place, bands));
  };
  for (const map of L.MAPS) {
    const located = map.locations.filter((place) => place.country);
    const wrong = located.filter((place) => !wellPlaced(place));
    ok(`carte ${map.id} : chaque lieu rattaché tombe dans son pays, à ${TOLERANCE_KM} km près`, located.length > 0 && !wrong.length, wrong.length ? `${wrong.length} faux : ${wrong.slice(0, 8).map((p) => `${p.id} ${p.country} (${p.lat.toFixed(2)}, ${p.lng.toFixed(2)})`).join(" · ")}` : `${located.length} lieux`);
  }
  const iceland = L.LOCATION_BY_ID["gg-0369"], cape = L.LOCATION_BY_ID["gg-0403"], alaska = L.LOCATION_BY_ID["gg-0626"];
  ok("le contrôle n'est pas aveugle : l'Islande, le cap Nord et l'Alaska redéclarés « RU » sont refusés, la vraie Tchoukotka (au-delà de 180°) acceptée", [iceland, cape, alaska].every((p) => !wellPlaced({ ...p, country: "RU" })) && wellPlaced({ country: "RU", lat: 66, lng: -172 }));
  const fixed = { NO: ["0403", "0783", "1018", "1019", "1020", "1021", "1022", "1023", "1026", "1027", "1028", "1029", "1030"], IS: ["0369", "0507", "0850", "0851", "0852", "0853", "0854"], US: ["0626"], FI: ["0337"] };
  ok("les 22 lieux corrigés portent leur pays (13 Norvège, 7 Islande, 1 Alaska, 1 Finlande)", Object.entries(fixed).every(([code, ids]) => ids.every((id) => L.LOCATION_BY_ID[`gg-${id}`]?.country === code)) && Object.values(fixed).flat().length === 22);
}

section("noms de la carte dans la langue du jeu (2026-12-27)");
{
  const shield = { id: "ot-shields", type: "symbol", layout: { "text-field": ["format"] } };
  const named = (style) => style.layers.filter((layer) => layer.layout?.["text-field"]?.[0] === "coalesce");
  const fields = (layer) => layer.layout["text-field"].slice(1).map(([, field]) => field).join(" ");
  const fr = named(G.buildGuessMapStyle(shield, "fr")), en = named(G.buildGuessMapStyle(shield, "en"));
  ok("rues, parcs, villes, capitales et pays (7 couches) se lisent en français, avec repli anglais puis latin puis natif", fr.length === 7 && fr.every((layer) => fields(layer) === "name:fr name:en name:latin name"));
  ok("jeu en anglais : les mêmes 7 couches en anglais, sans aucun nom français en repli", en.length === 7 && en.every((layer) => fields(layer) === "name:en name:latin name"));
  const changes = [];
  const fakeMap = { getStyle: () => G.buildGuessMapStyle(shield, "fr"), setLayoutProperty: (id, property, value) => changes.push({ id, property, value }) };
  G.applyLabelLanguage(fakeMap, "en");
  ok("un changement de langue réécrit ces 7 couches et elles seules (jamais les panneaux routiers)", changes.length === 7 && changes.every((c) => c.property === "text-field" && !JSON.stringify(c.value).includes("name:fr")) && !changes.some((c) => c.id === shield.id));
  const gameSrc = fs.readFileSync(path.join(ROOT, "components", "ousthat", "OusThatGame.js"), "utf8");
  const mapSrc = fs.readFileSync(path.join(ROOT, "components", "ousthat", "GuessMap.js"), "utf8");
  ok("la langue du jeu arrive à la carte, en jeu comme à la révélation, à sa création et ensuite", /reveal: null, lang,/.test(gameSrc) && /\{ reveal: mapReveal, lang,/.test(gameSrc) && mapSrc.includes("buildGuessMapStyle(makeShieldLayer(GUESS_MAP_SOURCE_ID), langRef.current)") && mapSrc.includes("applyLabelLanguage(mapRef.current, lang)"));
}

console.log(fails ? `\n${fails} ÉCHEC(S) sur ${total} contrôles.\n` : `\n${total}/${total} contrôles verts.\n`);
if (process.argv.includes("--falsify")) console.log("Mutation active : ce passage ne doit JAMAIS être vert.\n");
process.exit(fails ? 1 : 0);
