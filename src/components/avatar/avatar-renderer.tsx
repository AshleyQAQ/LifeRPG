"use client";

import { useMemo } from "react";
import type { AvatarConfig } from "@/types/journey";
import {
  BACKGROUND_STYLES,
  SKIN_TONES,
  defaultAvatarConfig,
} from "./avatar-types";

export interface ModularAvatarProps {
  config?: AvatarConfig | null;
  size?: number | string;
  className?: string;
  showBackdrop?: boolean;
  priorityAnimation?: boolean;
}

export function ModularAvatar({
  config,
  size = 140,
  className = "",
  showBackdrop = true,
}: ModularAvatarProps) {
  const current = config || defaultAvatarConfig;

  const skin = useMemo(() => {
    return (
      SKIN_TONES.find((s) => s.id === current.skinTone) || SKIN_TONES[1]
    );
  }, [current.skinTone]);

  const bg = useMemo(() => {
    return (
      BACKGROUND_STYLES.find((b) => b.id === current.background) ||
      BACKGROUND_STYLES[0]
    );
  }, [current.background]);

  const hairColor = current.hairColor || "#1e232a";
  const outfitColor = current.outfitColor || "#287a5b";

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden select-none ${className}`}
      style={{ width: size, height: size }}
      aria-label="Player Character Avatar"
      role="img"
    >
      <svg
        viewBox="0 0 200 240"
        className="w-full h-full drop-shadow-xs"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Subtle skin shadow gradient */}
          <linearGradient id="skinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="60%" stopColor={skin.color} />
            <stop offset="100%" stopColor={skin.shadowColor} />
          </linearGradient>

          {/* Background radial aura */}
          <radialGradient id="bgAura" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor={bg.color} stopOpacity="1" />
            <stop offset="85%" stopColor={bg.color} stopOpacity="0.85" />
            <stop offset="100%" stopColor={bg.color} stopOpacity="0.4" />
          </radialGradient>

          {/* Outfit lighting filter */}
          <linearGradient id="outfitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={outfitColor} />
            <stop offset="100%" stopColor={outfitColor} stopOpacity="0.82" />
          </linearGradient>

          {/* Glass reflection gradient */}
          <linearGradient id="glassReflect" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* 1. Backdrop Aura */}
        {showBackdrop && (
          <circle cx="100" cy="115" r="92" fill="url(#bgAura)" />
        )}

        {/* 2. Back Hair Layer (for long hair, ponytail, waves) */}
        <g id="layer-back-hair">
          {current.hairStyle === "ponytail" && (
            <path
              d="M135 60 C165 40, 185 70, 175 115 C165 145, 140 135, 132 110 Z"
              fill={hairColor}
            />
          )}
          {current.hairStyle === "wavy" && (
            <path
              d="M50 85 C35 120, 40 170, 60 190 C68 175, 55 140, 65 105 Z M150 85 C165 120, 160 170, 140 190 C132 175, 145 140, 135 105 Z"
              fill={hairColor}
            />
          )}
          {current.hairStyle === "bob" && (
            <path
              d="M45 80 C36 115, 42 155, 62 165 C50 140, 48 105, 58 75 Z M155 80 C164 115, 158 155, 138 165 C150 140, 152 105, 142 75 Z"
              fill={hairColor}
            />
          )}
        </g>

        {/* 3. Neck & Body Base */}
        <g id="layer-body">
          {/* Neck */}
          <rect
            x="86"
            y="130"
            width="28"
            height="30"
            rx="6"
            fill={skin.shadowColor}
          />

          {/* Shoulders / Torso base */}
          <path
            d="M48 185 C48 165, 70 152, 100 152 C130 152, 152 165, 152 185 L158 240 L42 240 Z"
            fill="url(#outfitGrad)"
          />
        </g>

        {/* 4. Outfit Layer */}
        <g id="layer-outfit">
          {current.outfit === "hoodie" && (
            <g>
              {/* Hood collar fold behind neck */}
              <path
                d="M74 154 C82 170, 118 170, 126 154 C136 166, 126 182, 100 182 C74 182, 64 166, 74 154 Z"
                fill="#181b1a"
                fillOpacity="0.18"
              />
              {/* Drawstrings */}
              <path
                d="M88 172 L88 198 M112 172 L112 198"
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeOpacity="0.8"
              />
              <circle cx="88" cy="200" r="2" fill="#ffffff" fillOpacity="0.9" />
              <circle cx="112" cy="200" r="2" fill="#ffffff" fillOpacity="0.9" />
              {/* Front kangaroo pouch line */}
              <path
                d="M70 215 Q100 218 130 215 L125 240 L75 240 Z"
                fill="#ffffff"
                fillOpacity="0.08"
              />
            </g>
          )}

          {current.outfit === "tech-jacket" && (
            <g>
              {/* High collar */}
              <path
                d="M78 148 L84 175 L116 175 L122 148 Z"
                fill="#111827"
              />
              {/* Center asymmetrical tech zip */}
              <path
                d="M96 175 L96 240"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Chest cyber line */}
              <path
                d="M60 190 L85 190"
                stroke="#38bdf8"
                strokeWidth="1.5"
                strokeOpacity="0.7"
              />
            </g>
          )}

          {current.outfit === "academic-blazer" && (
            <g>
              {/* Inner white collared shirt */}
              <path d="M85 152 L100 178 L115 152 Z" fill="#ffffff" />
              {/* Small necktie */}
              <path d="M97 165 L103 165 L101 190 L99 190 Z" fill="#b91c1c" />
              {/* Blazer lapels */}
              <path
                d="M74 154 L90 185 L65 240 L45 240 Z"
                fill="#1f2937"
                fillOpacity="0.3"
              />
              <path
                d="M126 154 L110 185 L135 240 L155 240 Z"
                fill="#1f2937"
                fillOpacity="0.3"
              />
            </g>
          )}

          {current.outfit === "casual-tee" && (
            <g>
              {/* Clean crewneck collar ring */}
              <path
                d="M80 152 C88 166, 112 166, 120 152"
                stroke="#ffffff"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
                strokeOpacity="0.9"
              />
              <path
                d="M100 172 L100 185"
                stroke="#000000"
                strokeWidth="1.5"
                strokeOpacity="0.1"
              />
            </g>
          )}

          {current.outfit === "cozy-knit" && (
            <g>
              {/* Ribbed rounded sweater collar */}
              <path
                d="M78 152 C88 164, 112 164, 122 152"
                stroke="#ffffff"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
                strokeOpacity="0.25"
              />
              {/* Texture vertical lines */}
              <path
                d="M72 190 L72 230 M88 192 L88 235 M112 192 L112 235 M128 190 L128 230"
                stroke="#ffffff"
                strokeWidth="1.5"
                strokeOpacity="0.15"
                strokeDasharray="3 3"
              />
            </g>
          )}
        </g>

        {/* 5. Head & Ears Base */}
        <g id="layer-head">
          {/* Left Ear */}
          <circle cx="48" cy="104" r="9" fill={skin.color} />
          <circle cx="48" cy="104" r="5" fill={skin.shadowColor} />

          {/* Right Ear */}
          <circle cx="152" cy="104" r="9" fill={skin.color} />
          <circle cx="152" cy="104" r="5" fill={skin.shadowColor} />

          {/* Cute Chubby Chibi Face */}
          <path
            d="M50 96 C50 60, 72 45, 100 45 C128 45, 150 60, 150 96 C150 132, 134 148, 100 148 C66 148, 50 132, 50 96 Z"
            fill="url(#skinGrad)"
          />

          {/* Cheerful Blushing Cheeks */}
          <ellipse
            cx="66"
            cy="114"
            rx="8"
            ry="4.5"
            fill={skin.blushColor}
            fillOpacity="0.45"
          />
          <ellipse
            cx="134"
            cy="114"
            rx="8"
            ry="4.5"
            fill={skin.blushColor}
            fillOpacity="0.45"
          />
        </g>

        {/* 6. Facial Features (Eyes, Eyebrows, Mouth) */}
        <g id="layer-face">
          {/* Eyebrows */}
          <path
            d="M68 85 Q78 81 88 84"
            stroke={hairColor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M132 85 Q122 81 112 84"
            stroke={hairColor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Mouth */}
          <path
            d="M93 124 Q100 131 107 124"
            stroke="#4a2818"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Nose - cute mini dot */}
          <circle cx="100" cy="112" r="1.5" fill={skin.shadowColor} />

          {/* Eyes Varieties */}
          {current.eyes === "sparkle" && (
            <g>
              {/* Left Eye */}
              <ellipse cx="76" cy="102" rx="7.5" ry="9" fill="#181b1a" />
              <circle cx="74" cy="98" r="3.2" fill="#ffffff" />
              <circle cx="78.5" cy="105" r="1.6" fill="#ffffff" />
              {/* Right Eye */}
              <ellipse cx="124" cy="102" rx="7.5" ry="9" fill="#181b1a" />
              <circle cx="122" cy="98" r="3.2" fill="#ffffff" />
              <circle cx="126.5" cy="105" r="1.6" fill="#ffffff" />
            </g>
          )}

          {current.eyes === "confident" && (
            <g>
              {/* Determined sharp eyes */}
              <path
                d="M66 98 Q76 92 86 98 L84 105 Q75 108 68 104 Z"
                fill="#181b1a"
              />
              <circle cx="76" cy="101" r="2.2" fill="#ffffff" />
              <path
                d="M134 98 Q124 92 114 98 L116 105 Q125 108 132 104 Z"
                fill="#181b1a"
              />
              <circle cx="124" cy="101" r="2.2" fill="#ffffff" />
            </g>
          )}

          {current.eyes === "curious" && (
            <g>
              {/* Big round wide eyes */}
              <circle cx="76" cy="101" r="8.5" fill="#181b1a" />
              <circle cx="74" cy="98" r="3.5" fill="#ffffff" />
              <circle cx="124" cy="101" r="8.5" fill="#181b1a" />
              <circle cx="122" cy="98" r="3.5" fill="#ffffff" />
            </g>
          )}

          {current.eyes === "focused" && (
            <g>
              {/* Analytical straight lids */}
              <rect x="67" y="97" width="16" height="8" rx="3.5" fill="#181b1a" />
              <circle cx="77" cy="101" r="2" fill="#ffffff" />
              <rect x="117" y="97" width="16" height="8" rx="3.5" fill="#181b1a" />
              <circle cx="123" cy="101" r="2" fill="#ffffff" />
            </g>
          )}

          {current.eyes === "chill" && (
            <g>
              {/* Joyful curved crescent eyes ^_^ */}
              <path
                d="M66 102 Q76 93 86 102"
                stroke="#181b1a"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M114 102 Q124 93 134 102"
                stroke="#181b1a"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}
        </g>

        {/* 7. Front Hair Layer (Bangs, Fringe, Styles) */}
        <g id="layer-front-hair">
          {current.hairStyle === "short-messy" && (
            <path
              d="M48 85 C42 42, 70 30, 100 30 C130 30, 158 42, 152 85 C146 72, 138 68, 130 78 C124 64, 114 62, 106 74 C98 62, 88 64, 82 76 C74 65, 62 70, 56 82 Z"
              fill={hairColor}
            />
          )}

          {current.hairStyle === "bob" && (
            <path
              d="M46 95 C40 40, 70 30, 100 30 C130 30, 160 40, 154 95 C154 75, 142 66, 126 72 C116 66, 106 66, 96 72 C80 66, 58 75, 52 95 Z"
              fill={hairColor}
            />
          )}

          {current.hairStyle === "curly" && (
            <path
              d="M44 80 C36 60, 48 40, 68 34 C82 26, 118 26, 132 34 C152 40, 164 60, 156 80 C150 68, 140 64, 132 72 C122 62, 110 62, 100 70 C90 62, 78 62, 68 72 C60 64, 50 68, 44 80 Z"
              fill={hairColor}
            />
          )}

          {current.hairStyle === "ponytail" && (
            <path
              d="M48 85 C44 45, 72 32, 100 32 C128 32, 156 45, 152 85 C146 70, 132 68, 120 74 C110 65, 90 65, 80 74 C68 68, 54 70, 48 85 Z"
              fill={hairColor}
            />
          )}

          {current.hairStyle === "wavy" && (
            <path
              d="M46 88 C40 42, 68 32, 100 32 C132 32, 160 42, 154 88 C144 72, 132 70, 124 82 C112 68, 92 68, 80 80 C70 72, 56 74, 46 88 Z"
              fill={hairColor}
            />
          )}

          {current.hairStyle === "spiky" && (
            <path
              d="M44 85 L56 60 L68 70 L82 45 L94 62 L108 38 L122 58 L136 45 L146 68 L156 85 C146 74, 134 72, 126 80 C116 70, 96 70, 84 80 C76 72, 56 74, 44 85 Z"
              fill={hairColor}
            />
          )}
        </g>

        {/* 8. Accessories */}
        <g id="layer-accessories">
          {current.accessory === "round-glasses" && (
            <g>
              {/* Left Lens */}
              <circle
                cx="75"
                cy="102"
                r="14"
                stroke="#0f172a"
                strokeWidth="2.5"
                fill="url(#glassReflect)"
              />
              {/* Right Lens */}
              <circle
                cx="125"
                cy="102"
                r="14"
                stroke="#0f172a"
                strokeWidth="2.5"
                fill="url(#glassReflect)"
              />
              {/* Bridge */}
              <path
                d="M89 100 Q100 97 111 100"
                stroke="#0f172a"
                strokeWidth="2.5"
                fill="none"
              />
              {/* Left Temple */}
              <path d="M61 100 L49 97" stroke="#0f172a" strokeWidth="2" />
              {/* Right Temple */}
              <path d="M139 100 L151 97" stroke="#0f172a" strokeWidth="2" />
            </g>
          )}

          {current.accessory === "headphones" && (
            <g>
              {/* Headband arch */}
              <path
                d="M44 100 C40 38, 160 38, 156 100"
                stroke="#1e293b"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              {/* Left Cup */}
              <rect
                x="38"
                y="90"
                width="12"
                height="28"
                rx="6"
                fill="#0f172a"
                stroke="#38bdf8"
                strokeWidth="1.5"
              />
              {/* Right Cup */}
              <rect
                x="150"
                y="90"
                width="12"
                height="28"
                rx="6"
                fill="#0f172a"
                stroke="#38bdf8"
                strokeWidth="1.5"
              />
            </g>
          )}

          {current.accessory === "cap" && (
            <g>
              {/* Cap Dome */}
              <path
                d="M48 68 C50 36, 150 36, 152 68 Z"
                fill="#1e293b"
              />
              {/* Visor / Brim */}
              <path
                d="M42 66 Q100 58 160 66 Q130 80 42 66 Z"
                fill="#0f172a"
              />
            </g>
          )}

          {current.accessory === "badge" && (
            <g transform="translate(122, 182)">
              {/* Four-point hero star pin on chest */}
              <path
                d="M8 0 L10 6 L16 8 L10 10 L8 16 L6 10 L0 8 L6 6 Z"
                fill="#f59e0b"
                stroke="#b45309"
                strokeWidth="1"
              />
              <circle cx="8" cy="8" r="2.5" fill="#fef08a" />
            </g>
          )}

          {/* RARE UNLOCK 1: 极客学霸金边眼镜 (Gold Scholar Wireframes) */}
          {current.accessory === "gold-glasses" && (
            <g id="acc-gold-glasses">
              <circle
                cx="75"
                cy="102"
                r="14"
                stroke="#f59e0b"
                strokeWidth="2.5"
                fill="url(#glassReflect)"
              />
              <circle
                cx="125"
                cy="102"
                r="14"
                stroke="#f59e0b"
                strokeWidth="2.5"
                fill="url(#glassReflect)"
              />
              <path d="M89 100 Q100 96 111 100" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
              <path d="M61 100 L49 97" stroke="#f59e0b" strokeWidth="2" />
              <path d="M139 100 L151 97" stroke="#f59e0b" strokeWidth="2" />
              <path d="M82 96 L85 99 L82 102 L79 99 Z" fill="#ffffff" />
              <path d="M132 96 L135 99 L132 102 L129 99 Z" fill="#ffffff" />
            </g>
          )}

          {/* RARE UNLOCK 2: 全栈先锋披风 (Heroic Developer Cape) */}
          {current.accessory === "dev-cape" && (
            <g id="acc-dev-cape">
              <circle cx="68" cy="162" r="5" fill="#f59e0b" stroke="#b45309" strokeWidth="1" />
              <circle cx="132" cy="162" r="5" fill="#f59e0b" stroke="#b45309" strokeWidth="1" />
              <path d="M73 163 Q100 172 127 163" stroke="#f59e0b" strokeWidth="2" fill="none" />
              <path d="M64 165 C52 195, 46 230, 48 240 L60 240 C56 210, 64 185, 70 166 Z" fill="#4338ca" opacity="0.9" />
              <path d="M136 165 C148 195, 154 230, 152 240 L140 240 C144 210, 136 185, 130 166 Z" fill="#4338ca" opacity="0.9" />
            </g>
          )}

          {/* RARE UNLOCK 3: 火焰法杖光环 (Flaming Aura Staff) */}
          {current.accessory === "flame-staff" && (
            <g id="acc-flame-staff">
              <rect x="168" y="70" width="5" height="150" rx="2.5" fill="#78350f" />
              <rect x="166" y="65" width="9" height="7" rx="2" fill="#f59e0b" />
              <polygon points="170.5,42 178,54 170.5,66 163,54" fill="#dc2626" stroke="#fca5a5" strokeWidth="1" />
              <circle cx="170.5" cy="54" r="14" fill="#f97316" opacity="0.3" />
              <circle cx="170.5" cy="54" r="8" fill="#fbbf24" opacity="0.5" />
              <circle cx="170.5" cy="54" r="3" fill="#ffffff" />
            </g>
          )}

          {/* RARE UNLOCK 4: 主线冠军王冠 (Royal Champion Crown) */}
          {current.accessory === "champion-crown" && (
            <g id="acc-champion-crown">
              <path d="M72 45 Q100 40 128 45 L126 49 Q100 44 74 49 Z" fill="#b45309" />
              <polygon points="73,46 70,25 84,36 100,20 116,36 130,25 127,46" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
              <circle cx="100" cy="33" r="3" fill="#dc2626" />
              <circle cx="85" cy="39" r="2" fill="#06b6d4" />
              <circle cx="115" cy="39" r="2" fill="#06b6d4" />
              <circle cx="100" cy="20" r="2" fill="#fef08a" />
              <circle cx="70" cy="25" r="1.5" fill="#fef08a" />
              <circle cx="130" cy="25" r="1.5" fill="#fef08a" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
