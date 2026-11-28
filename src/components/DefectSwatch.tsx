import type { DefectType } from '../types/defect';

interface DefectSwatchProps {
  type: DefectType;
  hovered: boolean;
}

const GRID_LINES = [12, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 168, 180, 192];
const HORIZ_LINES = [14, 28, 42, 56, 70, 84, 98];

export function DefectSwatch({ type, hovered }: DefectSwatchProps) {
  return (
    <div className="relative w-full h-36 sm:h-40 rounded-2xl overflow-hidden bg-[#0A0E16] border border-white/[0.06]">
      <svg
        viewBox="0 0 208 112"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="swatch-stain-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#9A6B42" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#6D482A" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#6D482A" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="swatch-oil-grad" cx="45%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#140C07" stopOpacity="0.96" />
            <stop offset="48%" stopColor="#6E441B" stopOpacity="0.78" />
            <stop offset="76%" stopColor="#22E4FF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#07090D" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="swatch-bleed-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF4D5E" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#D62B4D" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#FF4D5E" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="swatch-weftbar-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#22E4FF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFB020" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#22E4FF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Base woven background grid */}
        <g stroke="rgba(237, 235, 230, 0.14)" strokeWidth="2.2">
          {GRID_LINES.map((x) => {
            if (type === 'broken_yarn' && x === 108) return null;
            return <line key={`v-${x}`} x1={x} y1={0} x2={x} y2={112} />;
          })}
        </g>

        <g stroke="rgba(237, 235, 230, 0.2)" strokeWidth="2.2">
          {HORIZ_LINES.map((y) => {
            if (type === 'missing_thread' && y === 56) return null;
            const shiftY =
              type === 'missing_thread' && hovered
                ? y === 42
                  ? -4.5
                  : y === 70
                    ? 4.5
                    : 0
                : 0;
            return (
              <line
                key={`h-${y}`}
                x1={0}
                y1={y}
                x2={208}
                y2={y}
                style={{
                  transform: `translateY(${shiftY}px)`,
                  transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />
            );
          })}
        </g>

        {/* Defect-specific procedural animated visual */}
        {type === 'hole' && (
          <g
            style={{
              transformOrigin: '104px 56px',
              transform: hovered ? 'scale(1.22)' : 'scale(1)',
              transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Dark void puncture */}
            <ellipse cx="104" cy="56" rx="22" ry="18" fill="#05070B" />
            {/* Frayed radial fibers */}
            {[0, 35, 72, 115, 152, 195, 235, 275, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = 104 + Math.cos(rad) * 18;
              const y1 = 56 + Math.sin(rad) * 15;
              const x2 = 104 + Math.cos(rad) * (hovered ? 32 : 25);
              const y2 = 56 + Math.sin(rad) * (hovered ? 26 : 20);
              return (
                <line
                  key={deg}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#EDEBE6"
                  strokeOpacity="0.68"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              );
            })}
            <ellipse
              cx="104"
              cy="56"
              rx="24"
              ry="20"
              fill="none"
              stroke="#FF4D5E"
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
          </g>
        )}

        {type === 'stain' && (
          <g
            style={{
              transformOrigin: '106px 56px',
              transform: hovered ? 'scale(1.26) rotate(4deg)' : 'scale(1)',
              transition: 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <ellipse cx="106" cy="56" rx="44" ry="30" fill="url(#swatch-stain-grad)" />
            <ellipse cx="122" cy="48" rx="22" ry="16" fill="url(#swatch-stain-grad)" />
            <ellipse
              cx="106"
              cy="56"
              rx="34"
              ry="22"
              fill="none"
              stroke="#FFB020"
              strokeOpacity="0.55"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          </g>
        )}

        {type === 'oil_spot' && (
          <g
            style={{
              transformOrigin: '104px 56px',
              transform: hovered ? 'scale(1.24)' : 'scale(1)',
              transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <circle cx="104" cy="56" r="34" fill="url(#swatch-oil-grad)" />
            <circle
              cx="104"
              cy="56"
              r="24"
              fill="none"
              stroke="#FFB020"
              strokeOpacity={hovered ? '0.85' : '0.45'}
              strokeWidth="1.2"
            />
          </g>
        )}

        {type === 'broken_yarn' && (
          <g>
            {/* Upper snapped yarn recoiling upward */}
            <path
              d={hovered ? 'M 108 0 Q 108 20 96 34' : 'M 108 0 Q 108 26 104 42'}
              fill="none"
              stroke="#FF4D5E"
              strokeWidth="2.8"
              strokeLinecap="round"
              style={{ transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
            {/* Lower snapped yarn curling downward */}
            <path
              d={hovered ? 'M 108 112 Q 112 88 126 76' : 'M 108 112 Q 110 82 114 68'}
              fill="none"
              stroke="#FF4D5E"
              strokeWidth="2.8"
              strokeLinecap="round"
              style={{ transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
            <circle
              cx="108"
              cy="56"
              r={hovered ? 18 : 13}
              fill="none"
              stroke="#FF4D5E"
              strokeOpacity="0.65"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              style={{ transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          </g>
        )}

        {type === 'slub' && (
          <g>
            <path
              d="M 0 56 L 68 56 C 84 44, 124 44, 140 56 L 208 56 C 140 56, 124 68, 68 56 Z"
              fill="#22E4FF"
              fillOpacity={hovered ? '0.32' : '0.18'}
              stroke="#22E4FF"
              strokeWidth={hovered ? '2.4' : '1.6'}
              style={{
                transformOrigin: '104px 56px',
                transform: hovered ? 'scaleY(1.45) scaleX(1.08)' : 'scaleY(1)',
                transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
            <ellipse
              cx="104"
              cy="56"
              rx="26"
              ry={hovered ? 10 : 7}
              fill="#EDEBE6"
              fillOpacity="0.65"
              style={{ transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          </g>
        )}

        {type === 'weft_bar' && (
          <g
            style={{
              transform: hovered ? 'translateY(6px)' : 'translateY(0px)',
              transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <rect x="0" y="34" width="208" height="36" fill="url(#swatch-weftbar-grad)" />
            {[40, 45, 50, 55, 60, 65].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="208"
                y2={y}
                stroke="#FFB020"
                strokeOpacity={hovered ? '0.68' : '0.42'}
                strokeWidth="1.5"
              />
            ))}
          </g>
        )}

        {type === 'missing_thread' && (
          <g>
            <rect
              x="0"
              y={hovered ? 46 : 49}
              width="208"
              height={hovered ? 20 : 14}
              fill="rgba(255, 77, 94, 0.14)"
              style={{ transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
            <line
              x1="0"
              y1="56"
              x2="208"
              y2="56"
              stroke="#FF4D5E"
              strokeWidth="1.4"
              strokeDasharray="6 5"
            />
          </g>
        )}

        {type === 'color_bleed' && (
          <g
            style={{
              transformOrigin: '104px 56px',
              transform: hovered ? 'scale(1.32)' : 'scale(1)',
              transition: 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <ellipse cx="104" cy="56" rx="48" ry="34" fill="url(#swatch-bleed-grad)" />
            <ellipse cx="86" cy="64" rx="28" ry="20" fill="url(#swatch-bleed-grad)" />
          </g>
        )}
      </svg>

      {/* Subtle corner reticle ticks */}
      <span className="pointer-events-none absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t border-l border-white/25" />
      <span className="pointer-events-none absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t border-r border-white/25" />
      <span className="pointer-events-none absolute bottom-2.5 left-2.5 w-2.5 h-2.5 border-b border-l border-white/25" />
      <span className="pointer-events-none absolute bottom-2.5 right-2.5 w-2.5 h-2.5 border-b border-r border-white/25" />
    </div>
  );
}
