"use client";

import React, { useEffect, useRef, useState } from "react";

export type ClockPreset =
  | "minimalist_ring"
  | "floating_numerals"
  | "sunburst_brass"
  | "fluted_walnut"
  | "led_halo"
  | string;

interface Clock3DRendererProps {
  preset?: ClockPreset;
  finishHex?: string;
  accentHex?: string;
  sizePx?: number;
  interactiveTilt?: boolean;
  darkSurface?: boolean;
  className?: string;
}

export function Clock3DRenderer({
  preset = "minimalist_ring",
  finishHex = "#18181B",
  accentHex = "#C9A46A",
  sizePx = 280,
  interactiveTilt = false,
  darkSurface = false,
  className = "",
}: Clock3DRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 14, sy: 22 });
  // Deterministic initial time for SSR hydration safety, synced to real local time on mount
  const [angles, setAngles] = useState({ sec: 180, min: 60, hour: 305 });

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const ms = now.getMilliseconds();
      const s = now.getSeconds() + ms / 1000;
      const m = now.getMinutes() + s / 60;
      const h = (now.getHours() % 12) + m / 60;
      setAngles({
        sec: s * 6,
        min: m * 6,
        hour: h * 30,
      });
    };
    updateClock();
    const id = setInterval(updateClock, 80);
    return () => clearInterval(id);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactiveTilt || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 18,
      ry: nx * 18,
      sx: 16 - nx * 24,
      sy: 26 - ny * 24,
    });
  };

  const handlePointerLeave = () => {
    if (!interactiveTilt) return;
    setTilt({ rx: 0, ry: 0, sx: 14, sy: 22 });
  };

  const isLightBody =
    finishHex.toLowerCase() === "#e7e2d8" ||
    finishHex.toLowerCase() === "#d4d4d8" ||
    finishHex.toLowerCase() === "#d6c5ae" ||
    finishHex.toLowerCase() === "#c7b299";

  const handColor =
    preset === "led_halo"
      ? "#C9A46A"
      : isLightBody
        ? "#18181B"
        : darkSurface
          ? "#F5F5F7"
          : "#F5F5F7";

  const uid = `${preset}-${finishHex.replace("#", "")}`;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        width: sizePx,
        height: sizePx,
        perspective: "1100px",
      }}
      className={`relative select-none flex items-center justify-center ${className}`}
    >
      {/* Dynamic Ambient Halo for LED Halo preset */}
      {preset === "led_halo" && (
        <div
          className="absolute inset-[8%] rounded-full pointer-events-none transition-transform duration-300"
          style={{
            background:
              "radial-gradient(circle, rgba(201,164,106,0.58) 0%, rgba(217,155,67,0.28) 54%, transparent 74%)",
            filter: "blur(18px)",
            transform: `translate(${tilt.sx * 0.15}px, ${tilt.sy * 0.15}px) scale(1.12)`,
          }}
        />
      )}

      {/* Multi-layer architectural wall shadow */}
      <div
        className="absolute inset-[10%] rounded-full pointer-events-none transition-all duration-200 ease-out"
        style={{
          boxShadow: `${tilt.sx}px ${tilt.sy}px 38px rgba(0,0,0,${darkSurface ? 0.65 : 0.34}), ${
            tilt.sx * 0.4
          }px ${tilt.sy * 0.4}px 14px rgba(0,0,0,0.22)`,
        }}
      />

      {/* 3D Transformed Clock Assembly */}
      <div
        className="relative w-full h-full transition-transform duration-200 ease-out"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <svg viewBox="0 0 400 400" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`metal-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={finishHex} stopOpacity="1" />
              <stop offset="45%" stopColor="#ffffff" stopOpacity="0.24" />
              <stop offset="100%" stopColor={finishHex} stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id={`bevel-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.38" />
              <stop offset="50%" stopColor={accentHex} stopOpacity="0.85" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.45" />
            </linearGradient>
            <radialGradient id={`dial-${uid}`} cx="38%" cy="32%" r="72%">
              <stop offset="0%" stopColor={isLightBody ? "#FAF8F4" : "#27272C"} />
              <stop offset="100%" stopColor={finishHex} />
            </radialGradient>
            <filter id={`drop-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="4" dy="8" stdDeviation="6" floodColor="#000000" floodOpacity="0.35" />
            </filter>
          </defs>

          {/* PRESET 1: MINIMALIST RING */}
          {preset === "minimalist_ring" && (
            <g>
              {/* Outer cantilevered ring */}
              <circle
                cx="200"
                cy="200"
                r="176"
                fill="none"
                stroke={finishHex}
                strokeWidth="22"
                filter={`url(#drop-${uid})`}
              />
              <circle
                cx="200"
                cy="200"
                r="186"
                fill="none"
                stroke={`url(#bevel-${uid})`}
                strokeWidth="2.5"
              />
              {/* Inner intersecting architectural ring */}
              <circle
                cx="200"
                cy="200"
                r="134"
                fill="none"
                stroke={accentHex}
                strokeWidth="5"
                strokeOpacity="0.88"
                filter={`url(#drop-${uid})`}
              />
              {/* 12 elevated baton indices bridging the ring */}
              {Array.from({ length: 12 }).map((_, i) => {
                const deg = i * 30;
                const isCardinal = i % 3 === 0;
                return (
                  <g key={i} transform={`rotate(${deg} 200 200)`}>
                    <rect
                      x={isCardinal ? 197.5 : 198.5}
                      y={isCardinal ? 20 : 28}
                      width={isCardinal ? 5 : 3}
                      height={isCardinal ? 24 : 14}
                      rx="1.5"
                      fill={isCardinal ? accentHex : "#F5F5F7"}
                      opacity={isCardinal ? 1 : 0.72}
                    />
                  </g>
                );
              })}
              {/* Floating center pedestal */}
              <circle
                cx="200"
                cy="200"
                r="34"
                fill={`url(#dial-${uid})`}
                stroke={accentHex}
                strokeWidth="2"
                filter={`url(#drop-${uid})`}
              />
            </g>
          )}

          {/* PRESET 2: SUNBURST BRASS */}
          {preset === "sunburst_brass" && (
            <g>
              {/* 24 Faceted 3D Rays */}
              {Array.from({ length: 24 }).map((_, i) => {
                const deg = i * 15;
                const isMajor = i % 2 === 0;
                return (
                  <g key={i} transform={`rotate(${deg} 200 200)`} filter={`url(#drop-${uid})`}>
                    <polygon
                      points={isMajor ? "200,14 205,98 195,98" : "200,36 203.5,104 196.5,104"}
                      fill={isMajor ? accentHex : finishHex}
                      opacity={isMajor ? 0.96 : 0.78}
                    />
                  </g>
                );
              })}
              {/* Recessed Obsidian Core */}
              <circle
                cx="200"
                cy="200"
                r="102"
                fill={`url(#dial-${uid})`}
                stroke={accentHex}
                strokeWidth="4"
                filter={`url(#drop-${uid})`}
              />
              <circle cx="200" cy="200" r="88" fill="none" stroke={accentHex} strokeWidth="1" strokeOpacity="0.4" />
              {Array.from({ length: 12 }).map((_, i) => (
                <circle
                  key={i}
                  cx="200"
                  cy="122"
                  r={i % 3 === 0 ? 3.5 : 2}
                  fill={accentHex}
                  transform={`rotate(${i * 30} 200 200)`}
                />
              ))}
            </g>
          )}

          {/* PRESET 3: FLUTED WALNUT */}
          {preset === "fluted_walnut" && (
            <g>
              {/* Outer timber cylinder */}
              <circle
                cx="200"
                cy="200"
                r="174"
                fill={finishHex}
                stroke={accentHex}
                strokeWidth="3.5"
                filter={`url(#drop-${uid})`}
              />
              {/* 36 Radial sculpted flutes */}
              {Array.from({ length: 36 }).map((_, i) => (
                <line
                  key={i}
                  x1="200"
                  y1="30"
                  x2="200"
                  y2="132"
                  stroke={i % 2 === 0 ? "rgba(0,0,0,0.34)" : "rgba(255,255,255,0.14)"}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  transform={`rotate(${i * 10} 200 200)`}
                />
              ))}
              {/* Inner recessed ring */}
              <circle
                cx="200"
                cy="200"
                r="128"
                fill={`url(#dial-${uid})`}
                stroke={accentHex}
                strokeWidth="2"
                filter={`url(#drop-${uid})`}
              />
              {/* 12 raised brass batons */}
              {Array.from({ length: 12 }).map((_, i) => (
                <rect
                  key={i}
                  x="198"
                  y="44"
                  width="4"
                  height={i % 3 === 0 ? 22 : 13}
                  rx="2"
                  fill={accentHex}
                  transform={`rotate(${i * 30} 200 200)`}
                />
              ))}
            </g>
          )}

          {/* PRESET 4: LED HALO */}
          {preset === "led_halo" && (
            <g>
              {/* Glowing 2700K corona ring */}
              <circle
                cx="200"
                cy="200"
                r="168"
                fill="none"
                stroke="#F5C97B"
                strokeWidth="12"
                strokeOpacity="0.6"
              />
              {/* Floating Smoked Monolith Disc */}
              <circle
                cx="200"
                cy="200"
                r="158"
                fill={`url(#dial-${uid})`}
                stroke={accentHex}
                strokeWidth="3"
                filter={`url(#drop-${uid})`}
              />
              {/* Recessed hairline chapter ring */}
              <circle
                cx="200"
                cy="200"
                r="138"
                fill="none"
                stroke={accentHex}
                strokeWidth="1.2"
                strokeDasharray="3 8"
                strokeOpacity="0.65"
              />
              {/* Glowing 12, 3, 6, 9 micro-slits */}
              {[0, 90, 180, 270].map((deg) => (
                <rect
                  key={deg}
                  x="198"
                  y="54"
                  width="4"
                  height="18"
                  rx="2"
                  fill="#F5C97B"
                  transform={`rotate(${deg} 200 200)`}
                />
              ))}
            </g>
          )}

          {/* PRESET 5: FLOATING NUMERALS */}
          {preset === "floating_numerals" && (
            <g>
              {/* Tiered architectural ring */}
              <circle
                cx="200"
                cy="200"
                r="174"
                fill="none"
                stroke={finishHex}
                strokeWidth="10"
                filter={`url(#drop-${uid})`}
              />
              <circle
                cx="200"
                cy="200"
                r="158"
                fill={`url(#dial-${uid})`}
                fillOpacity="0.92"
                stroke={accentHex}
                strokeWidth="1.5"
                filter={`url(#drop-${uid})`}
              />
              {/* Elevated Architectural Numerals */}
              {[
                { label: "XII", x: 200, y: 80 },
                { label: "III", x: 320, y: 207 },
                { label: "VI", x: 200, y: 334 },
                { label: "IX", x: 80, y: 207 },
              ].map((num) => (
                <text
                  key={num.label}
                  x={num.x}
                  y={num.y}
                  textAnchor="middle"
                  fill={accentHex}
                  fontSize="24"
                  fontFamily="var(--font-cormorant)"
                  fontWeight="600"
                  letterSpacing="2"
                  filter={`url(#drop-${uid})`}
                >
                  {num.label}
                </text>
              ))}
              {Array.from({ length: 12 }).map((_, i) =>
                i % 3 !== 0 ? (
                  <rect
                    key={i}
                    x="198.5"
                    y="64"
                    width="3"
                    height="12"
                    rx="1.5"
                    fill={isLightBody ? "#18181B" : "#E4E4E7"}
                    opacity="0.7"
                    transform={`rotate(${i * 30} 200 200)`}
                  />
                ) : null
              )}
            </g>
          )}

          {/* Subtle Wordmark */}
          <text
            x="200"
            y="148"
            textAnchor="middle"
            fill={isLightBody ? "#18181B" : accentHex}
            fontSize="10"
            fontFamily="var(--font-jakarta)"
            letterSpacing="4"
            opacity="0.85"
          >
            VELORA
          </text>

          {/* REAL-TIME SWEEP CLOCK HANDS */}
          {/* Hour Hand */}
          <g transform={`rotate(${angles.hour} 200 200)`} filter={`url(#drop-${uid})`}>
            <polygon points="196,216 197.5,112 202.5,112 204,216" fill={handColor} />
          </g>

          {/* Minute Hand */}
          <g transform={`rotate(${angles.min} 200 200)`} filter={`url(#drop-${uid})`}>
            <polygon points="197.2,222 198.4,72 201.6,72 202.8,222" fill={handColor} />
          </g>

          {/* Continuous Sweep Second Hand */}
          <g transform={`rotate(${angles.sec} 200 200)`}>
            <line x1="200" y1="234" x2="200" y2="56" stroke={accentHex} strokeWidth="2" strokeLinecap="round" />
            <circle cx="200" cy="234" r="3" fill={accentHex} />
          </g>

          {/* Machined Center Cap */}
          <circle cx="200" cy="200" r="9" fill={accentHex} filter={`url(#drop-${uid})`} />
          <circle cx="200" cy="200" r="3.5" fill={finishHex} />
        </svg>
      </div>
    </div>
  );
}
