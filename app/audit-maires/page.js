"use client";
// OUTIL D'AUDIT — 2026-12-28. Les maires sculptés dans leur bureau, sans jouer l'audience : ?k=vasseur&pose=flat&humeur=listen&vue=seat
// 2026-12-28 : ?vieux=1 garde l'ancien bureau, ?sujet=budget|piscine change ce qui est posé dessus, `nuit` (0 à 1) tamise.
// `window.__voir({ pose, humeur, vue, cam, look, parle, ferme, rire, stable })` pose la scène d'un coup et rend l'image (pour les captures) ; sinon elle vit.
import { useEffect, useRef } from "react";
import * as B from "../../components/ferme/maireBureau";
import { lireCorps, habiller } from "../../components/ferme/maireCorps";
import { lireDecor, poser } from "../../components/ferme/maireDecor";

const charge = (src) => new Promise((ok, non) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = non; document.head.appendChild(s); });
export default function Page() {
  const ref = useRef(null);
  useEffect(() => {
    let mort = false; const q = new URLSearchParams(location.search);
    (async () => {
      if (!window.THREE) await charge("/vendor/three-r128/three.min.js"); const THREE = window.THREE, cv = ref.current; if (!cv || mort) return;
      const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(window.innerWidth, window.innerHeight, false); r.outputEncoding = THREE.sRGBEncoding;
      const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.04, 40); let of = null, co = null, cle = null, pose = null, t = 1;
      const V = { k: q.get("k") || "vasseur", pose: q.get("pose") || "flat", humeur: q.get("humeur") || "listen", vue: q.get("vue") || "seat" };
      const monte = async (k) => { if (of) { sc.remove(of.root); co && co.dispose(); of.dispose(); } cle = k; of = B.buildOffice(THREE, { topic: q.get("sujet") || undefined, mayorKey: k, plateLabel: "MAIRE", mayorName: "" }); sc.add(of.root); const c = q.get("ancien") ? null : await lireCorps(k); co = c ? habiller(THREE, of, c) : null; const d = q.get("vieux") ? null : await lireDecor(); if (d) { const vd = of; of.decor = poser(THREE, of, d); const ran = of.dispose; vd.dispose = () => { vd.decor.dispose(); ran.call(vd); }; if (q.get("nuit")) { const n = +q.get("nuit"), L = of.lights; of.decor.jour(1 - 0.85 * n); L.hemi.intensity = 0.50 - 0.34 * n; L.sun.intensity = 1.22 - 1.04 * n; L.fill.intensity = 0.34 - 0.18 * n; L.warm.intensity = 0.62 + 0.30 * n; } } window.__of = of; window.__co = co; pose = B.poseState(V.pose); };
      const trait = (dt, saute) => {
        t += dt; const v = B.VIEWS[V.vue] || B.VIEWS.seat, p = V.cam || v.pos, l = V.look || v.look; cam.position.set(...p); cam.lookAt(...l); cam.fov = V.fov || 45; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
        if (saute) pose = B.poseState(V.pose); else B.ease(pose, B.poseTarget(V.pose), dt, 2.6); pose.out = B.poseTarget(V.pose).out; B.applyPose(of, pose, t); if (of.maquette) of.maquette.pas(dt, t, 720); if (of.champagne) of.champagne.pas(dt, t, 0, of, cam, () => {});
        if (co) co.pas(dt, t, { pose: V.pose, humeur: V.humeur, cur: pose, tient: 0, parle: V.parle || 0, ferme: V.ferme != null ? V.ferme : B.blinkAt(t), rire: V.rire || 0, cam, saute }); r.render(sc, cam);
      };
      await monte(V.k); r.info.autoReset = true;
      window.__voir = async (o) => { Object.assign(V, { cam: null, look: null, fov: 0, parle: 0, ferme: 0, rire: 0, vue: "seat" }, o); if (V.k !== cle) await monte(V.k); V.stable = 1; t = 2; trait(0.02, true); trait(0.4, true); return { k: cle, corps: !!co, tri: r.info.render.triangles, appels: r.info.render.calls }; };
      window.__mesure = () => { const a = performance.now(); for (let i = 0; i < 60; i++) { B.applyPose(of, pose, t); co && co.pas(0.016, t += 0.016, { pose: V.pose, humeur: V.humeur, cur: pose, cam }); } const b = performance.now(); return (b - a) / 60; };
      let av = performance.now(); const boucle = (n) => { if (mort) return; const dt = Math.min(0.05, (n - av) / 1000); av = n; if (!V.stable) trait(dt); requestAnimationFrame(boucle); }; requestAnimationFrame(boucle); window.__pret = true;
    })();
    return () => { mort = true; };
  }, []);
  return <canvas ref={ref} style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh" }} />;
}
