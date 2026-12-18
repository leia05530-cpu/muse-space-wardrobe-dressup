import { useId } from "react";
import type { Outfit } from "./catalog";

function PatternShape({ pattern, color }: { pattern: Outfit["pattern"]; color: string }) {
  switch (pattern) {
    case "dots":
      return (<><circle cx="5" cy="5" r="3" fill={color} /><circle cx="15" cy="15" r="3" fill={color} /></>);
    case "stripes":
      return <rect x="0" y="4" width="20" height="5" fill={color} />;
    case "check":
      return (<><rect x="0" y="0" width="10" height="20" fill={color} opacity="0.5" /><rect x="0" y="0" width="20" height="10" fill={color} opacity="0.5" /></>);
    case "star":
      return <path d="M10 2 L12 8 L18 8 L13.5 11.5 L15 17 L10 13.5 L5 17 L6.5 11.5 L2 8 L8 8 Z" fill={color} />;
    case "heart":
      return <path d="M10 16 C4 11 3 7 6 4.5 C8.5 2.8 10 5 10 6 C10 5 11.5 2.8 14 4.5 C17 7 16 11 10 16 Z" fill={color} />;
    case "flower":
      return (<g fill={color}><circle cx="10" cy="4" r="3" /><circle cx="15" cy="8" r="3" /><circle cx="13" cy="14" r="3" /><circle cx="7" cy="14" r="3" /><circle cx="5" cy="8" r="3" /><circle cx="10" cy="9" r="2.4" fill="#FBD35B" /></g>);
    default:
      return null;
  }
}

export function Character({ outfit, label }: { outfit: Outfit; label?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const pid = `pat-${uid}`;
  const skin = "#FFDFC4";
  const torso = "M72 108 Q100 98 128 108 L124 152 Q100 160 76 152 Z";
  const skirt = "M76 148 Q100 158 124 148 L142 202 Q100 216 58 202 Z";
  const pantsL = "M78 150 L98 150 L96 206 L80 206 Z";
  const pantsR = "M102 150 L122 150 L120 206 L104 206 Z";
  return (
    <svg viewBox="0 0 200 260" role="img" aria-label={label ?? outfit.name} className="h-full w-full">
      <defs>
        <pattern id={pid} width="20" height="20" patternUnits="userSpaceOnUse">
          <PatternShape pattern={outfit.pattern} color={outfit.accent} />
        </pattern>
      </defs>
      {/* hair back */}
      {(outfit.hairStyle === "long") && <path d="M58 62 Q52 150 66 168 L134 168 Q148 150 142 62 Q100 30 58 62 Z" fill={outfit.hair} />}
      {(outfit.hairStyle === "twin") && (<><ellipse cx="52" cy="112" rx="16" ry="42" fill={outfit.hair} /><ellipse cx="148" cy="112" rx="16" ry="42" fill={outfit.hair} /></>)}
      {outfit.hairStyle === "pony" && <path d="M132 48 Q162 90 150 150 Q136 158 132 140 Q140 92 122 58 Z" fill={outfit.hair} />}
      {/* legs & shoes */}
      <rect x="82" y="196" width="13" height="38" rx="6" fill={skin} />
      <rect x="105" y="196" width="13" height="38" rx="6" fill={skin} />
      <ellipse cx="86" cy="240" rx="14" ry="8" fill={outfit.shoes} stroke="rgba(0,0,0,0.12)" />
      <ellipse cx="114" cy="240" rx="14" ry="8" fill={outfit.shoes} stroke="rgba(0,0,0,0.12)" />
      {/* arms */}
      <path d="M74 112 Q52 140 56 168" stroke={skin} strokeWidth="15" strokeLinecap="round" fill="none" />
      <path d="M126 112 Q148 140 144 168" stroke={skin} strokeWidth="15" strokeLinecap="round" fill="none" />
      <circle cx="70" cy="116" r="14" fill={outfit.top} />
      <circle cx="130" cy="116" r="14" fill={outfit.top} />
      {/* bottom */}
      {outfit.dress ? (
        <><path d={skirt} fill={outfit.bottom} /><path d={skirt} fill={`url(#${pid})`} opacity="0.55" /></>
      ) : (
        <><path d={pantsL} fill={outfit.bottom} /><path d={pantsR} fill={outfit.bottom} /></>
      )}
      {/* torso */}
      <path d={torso} fill={outfit.top} />
      <path d={torso} fill={`url(#${pid})`} opacity="0.55" />
      <path d="M84 104 Q100 114 116 104 L112 118 Q100 124 88 118 Z" fill={outfit.accent} opacity="0.85" />
      {/* head */}
      <circle cx="100" cy="70" r="40" fill={skin} />
      <circle cx="76" cy="82" r="7" fill="#F6A8B8" opacity="0.8" />
      <circle cx="124" cy="82" r="7" fill="#F6A8B8" opacity="0.8" />
      <ellipse cx="86" cy="72" rx="4" ry="6" fill="#33302E" />
      <ellipse cx="114" cy="72" rx="4" ry="6" fill="#33302E" />
      <circle cx="87.5" cy="69" r="1.6" fill="#fff" />
      <circle cx="115.5" cy="69" r="1.6" fill="#fff" />
      <path d="M93 86 Q100 92 107 86" stroke="#B85C5C" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* hair front */}
      {outfit.hairStyle === "bun" && <circle cx="100" cy="28" r="16" fill={outfit.hair} />}
      <path d="M60 70 Q58 28 100 28 Q142 28 140 70 Q128 46 112 52 Q100 40 86 52 Q70 46 60 70 Z" fill={outfit.hair} />
      {outfit.hairStyle === "short" && (<><path d="M60 66 Q56 96 66 100 L72 66 Z" fill={outfit.hair} /><path d="M140 66 Q144 96 134 100 L128 66 Z" fill={outfit.hair} /></>)}
      {/* accessory */}
      {outfit.accessory === "bow" && (
        <g fill={outfit.accent} stroke="rgba(0,0,0,0.1)">
          <path d="M128 38 L148 28 L146 50 Z" /><path d="M128 38 L110 28 L112 50 Z" /><circle cx="128" cy="39" r="6" />
        </g>
      )}
      {outfit.accessory === "hat" && (
        <g><ellipse cx="100" cy="40" rx="52" ry="11" fill="#F6E3C1" stroke="rgba(0,0,0,0.1)" /><path d="M72 40 Q76 14 100 14 Q124 14 128 40 Z" fill="#F6E3C1" /><rect x="72" y="32" width="56" height="8" fill={outfit.accent} /></g>
      )}
      {outfit.accessory === "cap" && (
        <g><path d="M64 46 Q70 20 100 20 Q130 20 136 46 Z" fill={outfit.accent} /><ellipse cx="138" cy="48" rx="20" ry="6" fill={outfit.accent} /></g>
      )}
      {outfit.accessory === "glasses" && (
        <g fill="none" stroke="#4A4038" strokeWidth="3"><circle cx="86" cy="72" r="13" /><circle cx="114" cy="72" r="13" /><path d="M99 72 L101 72" /></g>
      )}
      {outfit.accessory === "flower" && (
        <g transform="translate(132 44)"><g fill="#F49AC1"><circle cx="0" cy="-9" r="7" /><circle cx="9" cy="-3" r="7" /><circle cx="6" cy="8" r="7" /><circle cx="-6" cy="8" r="7" /><circle cx="-9" cy="-3" r="7" /></g><circle r="5" fill="#FBD35B" /></g>
      )}
      {outfit.accessory === "star" && (
        <path d="M132 28 L136 40 L148 40 L138 48 L142 60 L132 52 L122 60 L126 48 L116 40 L128 40 Z" fill="#FBD35B" stroke="rgba(0,0,0,0.12)" />
      )}
    </svg>
  );
}
