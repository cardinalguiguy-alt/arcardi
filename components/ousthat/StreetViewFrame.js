"use client";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { panoramaSettleMs } from "./rules";

const LOAD_WATCHDOG_MS = 18000;

export function streetViewUrl(location, key, lang = "fr") {
  if (!location || !key) return null;
  const params = new URLSearchParams({
    key,
    heading: String(location.heading),
    pitch: String(location.pitch),
    fov: String(location.fov),
    language: lang === "en" ? "en" : "fr",
  });
  // La plupart du stock élargi (2026-09-06) n'a pas de panoId figé : Google
  // résout alors le panorama le plus proche de la coordonnée, exactement
  // comme le fait GeoGuessr lui-même pour la majorité de ses propres lieux.
  // `pano=` reste préféré quand on l'a : un identifiant explicite ne peut
  // pas dériver vers un panorama voisin au fil du temps.
  if (location.panoId) params.set("pano", location.panoId);
  else if (Number.isFinite(location.lat) && Number.isFinite(location.lng)) params.set("location", `${location.lat},${location.lng}`);
  else return null;
  return `https://www.google.com/maps/embed/v1/streetview?${params.toString()}`;
}

// `preload` (2026-12-22, W-04) : le panorama de la manche SUIVANTE, chargé sous
// la révélation. La même iframe devient ensuite celle de la manche — jamais
// démontée ni déplacée (une iframe déplacée dans le DOM se recharge), d'où une
// clé par manche chez l'appelant. ⚠️ Il doit rester PLEIN CADRE (.ot-sv.preload) :
// l'ancien préchargement, 1×1 px hors écran, faisait bien partir `onLoad` mais
// Chrome suspend une iframe hors champ — zéro tuile téléchargée, image noire
// 2,5 s après l'affichage (mesuré) — et l'iframe était jetée, puis rechargée à
// neuf. L'accusé « chargé » de toutes les manches après la première était creux.
function StreetViewFrame({ location, roundId, lang, preload = false, onReady, onSlow }) {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY || "";
  const src = useMemo(() => streetViewUrl(location, key, lang), [location, key, lang]);
  const [loaded, setLoaded] = useState(false);
  const readySentRef = useRef(null);
  const openedAtRef = useRef(0);
  const settleTimerRef = useRef(null);
  const onReadyRef = useRef(onReady);
  const onSlowRef = useRef(onSlow);
  onReadyRef.current = onReady;
  onSlowRef.current = onSlow;

  useEffect(() => {
    setLoaded(false);
    readySentRef.current = null;
    openedAtRef.current = performance.now();
    return () => clearTimeout(settleTimerRef.current);
  }, [roundId, src]);

  // Le chien de garde ne parle que pour le panorama de la manche en cours : un
  // préchargement lent n'a rien à annoncer pendant la révélation.
  useEffect(() => {
    if (!src || preload || loaded) return;
    const timer = setTimeout(() => onSlowRef.current?.(), LOAD_WATCHDOG_MS);
    return () => clearTimeout(timer);
  }, [roundId, src, preload, loaded]);

  if (!src) return <div className="ot-sv ot-sv-missing" aria-hidden="true" />;

  return (
    <iframe
      key={roundId}
      className={"ot-sv" + (loaded ? " loaded" : "") + (preload ? " preload" : "")}
      aria-hidden={preload || undefined}
      src={src}
      title="Google Street View"
      loading="eager"
      // Pas de allowFullScreen (audit 2026-09-06) : le plein écran natif de
      // Google fait disparaître tout le HUD Arcardi ET ramène à l'écran le
      // cartouche d'adresse, que l'arène rogne (.ot-sv, globals.css) — c'était
      // le moyen de triche le plus direct.
      // tabIndex=-1 : exclut l'iframe (et tout ce qu'elle contient) de la
      // navigation Tab, seconde moitié du même contournement.
      tabIndex={-1}
      // Politique recommandée par Maps Embed : Google reçoit seulement
      // l'origine, assez pour valider les référents autorisés sans exposer
      // le code du salon ni le chemin complet.
      referrerPolicy="strict-origin-when-cross-origin"
      // Prêt = page ouverte + le temps que l'image se peigne, estimé sur LA
      // connexion de ce joueur (panoramaSettleMs, rules.js). L'accusé part d'ici,
      // chez chacun ; l'hôte n'ajoute plus de délai à lui.
      onLoad={() => {
        setLoaded(true);
        if (readySentRef.current === roundId) return;
        readySentRef.current = roundId;
        clearTimeout(settleTimerRef.current);
        settleTimerRef.current = setTimeout(() => onReadyRef.current?.(roundId), panoramaSettleMs(performance.now() - openedAtRef.current));
      }}
    />
  );
}

export default memo(StreetViewFrame);
