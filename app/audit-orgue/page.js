"use client";
// ÉCHAFAUDAGE — 2026-12-25, comme app/audit-tmp et app/audit-riders : la console de l'orgue seule, sans la ferme autour (?en=1 : en anglais ; ?nuit=1).
// Dans la console du navigateur : `__orgue` est l'instrument.
import { useEffect, useRef, useState } from "react";
import Orgue from "../../components/ferme/ConsoleOrgue";
import { creerInstrument } from "../../components/ferme/orgueJeu";
import { fstr } from "../../components/ferme/fermeStrings";
export default function AuditOrgue() {
  const [ok, setOk] = useState(false), ref = useRef(null), q = useRef({});
  useEffect(() => { q.current = Object.fromEntries(new URLSearchParams(window.location.search)); ref.current = creerInstrument({ entendu: () => false, envoie: () => {}, date: () => "25/12" }); window.__orgue = ref.current; setOk(true); }, []);
  if (!ok) return null; const L = fstr(q.current.en ? "en" : "fr").orgue;
  return <Orgue instrument={ref.current} L={L} fermer={() => {}} nuit={() => (q.current.nuit ? 1 : 0)} voisins={0} miroir={(g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#c9a86a"); d.addColorStop(1, "#4a3018"); g.fillStyle = d; g.fillRect(0, 0, w, h); }} />;
}
