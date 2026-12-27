"use client";
import SymbolIcon from "./SymbolIcon";
import { SYMBOLS } from "./constants";

/* ==========================================================================
   RoomIllustration — la salle en illustration vectorielle plate (SVG), façon
   décor de théâtre : silhouettes, aplats de couleur, un point de lumière
   chaud. CINQ "plans" fixes (entrance / door / storage / gate / sanctuary),
   chacun dessiné indépendamment comme un vrai écran de point-and-click —
   pas une seule scène 3D partagée. Même gabarit de scène (SceneShell) pour
   les 3 épreuves du prologue, pour rester cohérent visuellement du début à
   la fin :
     1. entrance + door       : "Le Réveil" (interrupteur, tube, cadrans).
     2. storage + gate        : "La Clé" (cachette, grille verrouillée).
     3. sanctuary             : "Le Cadenas" (cadenas final à 4 symboles).

   Tout le mouvement (vacillement de la lampe, brume qui dérive) est de la
   CSS pure (voir globals.css) : jamais calculé en JS, jamais synchronisé.
   La seule chose qui change avec l'état du jeu, c'est l'opacité du "voile"
   sombre qui recouvre toute la scène tant que la lampe n'est pas trouvée
   (une fois trouvée en épreuve 1, elle reste allumée pour tout le reste).
   ========================================================================== */

const PALETTE = {
  est:   { back: "#2a2118", side: "#221a12", floor: "#150f0a" },
  ouest: { back: "#1b2030", side: "#161a28", floor: "#0d0f18" },
};

function SceneShell({ side, lampLit, onWallClick, children }) {
  const pal = PALETTE[side] || PALETTE.est;
  return (
    <svg viewBox="0 0 800 480" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id="dia-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#12111c" />
          <stop offset="100%" stopColor="#050508" />
        </linearGradient>
        <radialGradient id="dia-lamp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f2d9a0" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#f2d9a0" stopOpacity="0" />
        </radialGradient>
        <filter id="dia-soft-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      <rect x="0" y="0" width="800" height="480" fill="url(#dia-bg)" />

      {/* Plafond (fine bande), murs, sol — mêmes formes pour tous les plans */}
      <polygon points="0,10 170,50 630,50 800,10" fill="#08080d" />
      <polygon className="dia-hotspot" onClick={onWallClick} points="0,470 0,10 170,50 170,350" fill={pal.side} />
      <polygon className="dia-hotspot" onClick={onWallClick} points="800,470 800,10 630,50 630,350" fill={pal.side} />
      <rect className="dia-hotspot" onClick={onWallClick} x="170" y="50" width="460" height="300" fill={pal.back} />
      <polygon className="dia-hotspot" onClick={onWallClick} points="170,350 630,350 800,470 0,470" fill={pal.floor} />

      {/* Lampe suspendue */}
      <line x1="400" y1="10" x2="400" y2="62" stroke="#2a2620" strokeWidth="3" />
      <circle cx="400" cy="72" r="90" fill="url(#dia-lamp-glow)" className={lampLit ? "dia-lamp-glow-lit" : ""} style={{ opacity: lampLit ? 1 : 0, transition: "opacity 1.8s ease" }} />
      <circle cx="400" cy="72" r="9" fill="#f2d9a0" className={lampLit ? "dia-lamp-bulb-lit" : ""} style={{ opacity: lampLit ? 1 : 0.08, transition: "opacity 1.8s ease" }} />

      {/* Brume basse, dérive lente en CSS */}
      <ellipse className="dia-fog dia-fog-a" cx="260" cy="368" rx="220" ry="20" fill="#ffffff" opacity="0.035" />
      <ellipse className="dia-fog dia-fog-b" cx="560" cy="378" rx="260" ry="22" fill="#ffffff" opacity="0.03" />

      {children}

      {/* Voile d'obscurité : recouvre tout, s'efface en douceur une fois la
          lampe allumée. Jamais interactif (pointerEvents:none) : les clics
          "à tâtons" atteignent les vraies formes en dessous. */}
      <rect
        x="0" y="0" width="800" height="480"
        fill="#020203"
        pointerEvents="none"
        style={{ opacity: lampLit ? 0 : 0.94, transition: "opacity 1.8s ease" }}
      />
    </svg>
  );
}

function EntranceContent({ onTube, onSwitch }) {
  return (
    <>
      {/* Interrupteur, mur gauche */}
      <g className="dia-hotspot" onClick={onSwitch}>
        <rect className="dia-hit" x="25" y="250" width="120" height="120" />
        <rect x="72" y="290" width="26" height="40" rx="3" fill="#5a4d36" />
        <circle cx="85" cy="322" r="5" fill="#C9A24B" />
      </g>

      {/* Tube acoustique, mur droit */}
      <g className="dia-hotspot" onClick={onTube}>
        <rect className="dia-hit" x="602" y="168" width="120" height="120" />
        <ellipse cx="618" cy="228" rx="15" ry="19" fill="#7a6a4e" />
        <rect x="616" y="219" width="92" height="18" rx="9" fill="#8a7a5a" />
        <rect x="616" y="219" width="92" height="7" rx="3.5" fill="#a08a60" opacity="0.5" />
      </g>
    </>
  );
}

function DoorContent({ dialSymbols, otherCode, accent, doorGlow, onDoor, onPlaque }) {
  const dialX = [345, 400, 455];
  return (
    <>
      {doorGlow && (
        <rect x="296" y="116" width="208" height="268" rx="16" fill={accent} opacity="0.35" filter="url(#dia-soft-glow)" />
      )}

      {/* Porte scellée */}
      <g className="dia-hotspot" onClick={onDoor}>
        <rect x="300" y="120" width="200" height="260" rx="14" fill="#241c14" stroke={accent} strokeWidth="4" />
      </g>

      {/* 3 cadrans */}
      {dialX.map((cx, i) => (
        <g key={i}>
          <circle cx={cx} cy="235" r="27" fill="#3a3320" stroke={accent} strokeWidth="3" />
          <g transform={`translate(${cx - 17}, 218)`}>
            <SymbolIcon type={dialSymbols[i]} size={34} color="#e8e2d0" />
          </g>
        </g>
      ))}

      {/* Plaque gravée : code du PARTENAIRE */}
      <g className="dia-hotspot" onClick={onPlaque}>
        <rect x="168" y="196" width="104" height="76" rx="6" fill="#1a1712" stroke={accent} strokeWidth="2" />
      </g>
      {otherCode.map((sym, i) => (
        <g key={i} transform={`translate(${183 + i * 30}, 216)`}>
          <SymbolIcon type={sym} size={26} color="#d8cdb0" />
        </g>
      ))}
    </>
  );
}

/* `.dia-hit` (2026-12-27) : zone d'appui invisible autour d'un petit objet, pour le
   doigt. Elle ne répond qu'à un pointeur grossier (globals.css) : à la souris, la
   zone cliquable reste exactement le dessin. */

/* Note (zip 79) : l'ancienne épreuve 2 "La Clé" (cachettes à fouiller dans un
   débarras + grille verrouillée) a été remplacée par "L'Accord" (boîte à
   musique + intervalle sonore), rendue hors du diorama SVG par DiapasonGame.
   Les composants StorageContent/GateContent ont donc été retirés. */

function SanctuaryContent({ dialSymbols, otherCode, accent, lockGlow, candelabraLit, onLock, onTablet, onCandelabra }) {
  const dialX = [320, 373, 426, 479];
  return (
    <>
      {lockGlow && (
        <rect x="280" y="106" width="240" height="278" rx="16" fill={accent} opacity="0.35" filter="url(#dia-soft-glow)" />
      )}

      {/* Candélabre (mur gauche) : allumé, il rend lisible la tablette. */}
      <g className="dia-hotspot" onClick={onCandelabra}>
        <rect className="dia-hit" x="48" y="110" width="96" height="200" />
        {candelabraLit && (
          <circle cx="96" cy="150" r="60" fill="url(#dia-lamp-glow)" filter="url(#dia-soft-glow)" opacity="0.9" />
        )}
        <rect x="90" y="150" width="12" height="150" rx="3" fill="#5a4d36" />
        <rect x="66" y="146" width="60" height="10" rx="3" fill="#6a5a40" />
        {[74, 96, 118].map((cx, i) => (
          <g key={i}>
            <rect x={cx - 3} y="132" width="6" height="16" fill="#e8e2d0" />
            {candelabraLit && (
              <>
                <ellipse cx={cx} cy="126" rx="4" ry="8" fill="#f2d9a0" className="dia-lamp-bulb-lit" />
                <ellipse cx={cx} cy="128" rx="2" ry="4" fill="#fff6e0" />
              </>
            )}
          </g>
        ))}
      </g>

      {/* Corps du cadenas */}
      <g className="dia-hotspot" onClick={onLock}>
        <path d="M 350 190 L 350 150 Q 350 110 400 110 Q 450 110 450 150 L 450 190" fill="none" stroke={accent} strokeWidth="10" strokeLinecap="round" />
        <rect x="320" y="185" width="160" height="150" rx="14" fill="#241c14" stroke={accent} strokeWidth="4" />
      </g>

      {/* 4 anneaux à régler */}
      {dialX.map((cx, i) => (
        <g key={i}>
          <circle cx={cx} cy="262" r="22" fill="#3a3320" stroke={accent} strokeWidth="2.5" />
          <g transform={`translate(${cx - 14}, 248)`}>
            <SymbolIcon type={dialSymbols[i]} size={28} color="#e8e2d0" />
          </g>
        </g>
      ))}

      {/* Tablette gravée : code du PARTENAIRE (4 symboles), ILLISIBLE tant que
          le candélabre n'est pas allumé (marques floues) — c'est l'interaction
          de décor propre à l'épreuve 3. */}
      <g className="dia-hotspot" onClick={onTablet}>
        <rect x="580" y="150" width="140" height="180" rx="8" fill="#1a1712" stroke={accent} strokeWidth="2" />
      </g>
      {candelabraLit
        ? otherCode.map((sym, i) => (
            <g key={i} transform={`translate(${600 + (i % 2) * 50}, ${185 + Math.floor(i / 2) * 60})`}>
              <SymbolIcon type={sym} size={26} color="#d8cdb0" />
            </g>
          ))
        : [0, 1, 2, 3].map((i) => (
            <rect key={i} x={600 + (i % 2) * 50} y={190 + Math.floor(i / 2) * 60} width="26" height="20" rx="4" fill="#2a2418" opacity="0.7" />
          ))}
    </>
  );
}

export default function RoomIllustration({
  side, viewpoint, dialValues, otherCode, lockValues, otherLockCode,
  lockGlow, accent, lampLit, candelabraLit, doorGlow, onExamine,
}) {
  // Clics "flavor" (juste un texte d'examen) et INTERACTIONS DE DÉCOR (allumer
  // la lampe en ép.1, le candélabre en ép.3) : tout passe par onExamine, que
  // DiapasonGame interprète (il allume la lampe/le candélabre selon la clé).
  function touchDark() { if (!lampLit) onExamine("dark-search"); }
  function handleSwitch() { if (!lampLit) onExamine("switch-found"); }
  function handleTube() { if (lampLit) onExamine("tube"); else touchDark(); }
  function handleDoor() { if (lampLit) onExamine("door"); else touchDark(); }
  function handlePlaque() { if (lampLit) onExamine("plaque"); else touchDark(); }
  function handleLock() { onExamine("lock"); }
  function handleTablet() { onExamine("tablet"); }
  function handleCandelabra() { onExamine("candelabra-found"); }

  return (
    <SceneShell side={side} lampLit={lampLit} onWallClick={touchDark}>
      {viewpoint === "entrance" && <EntranceContent onTube={handleTube} onSwitch={handleSwitch} />}
      {viewpoint === "door" && (
        <DoorContent
          dialSymbols={dialValues.map((v) => SYMBOLS[v])}
          otherCode={otherCode}
          accent={accent}
          doorGlow={doorGlow}
          onDoor={handleDoor}
          onPlaque={handlePlaque}
        />
      )}
      {viewpoint === "sanctuary" && (
        <SanctuaryContent
          dialSymbols={lockValues.map((v) => SYMBOLS[v])}
          otherCode={otherLockCode}
          accent={accent}
          lockGlow={lockGlow}
          candelabraLit={candelabraLit}
          onLock={handleLock}
          onTablet={handleTablet}
          onCandelabra={handleCandelabra}
        />
      )}
    </SceneShell>
  );
}
