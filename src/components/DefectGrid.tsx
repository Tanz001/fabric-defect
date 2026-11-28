import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DEFECT_CATALOG, SEVERITY_STYLES, type DefectMeta } from '../types/defect';
import { DefectSwatch } from './DefectSwatch';

gsap.registerPlugin(ScrollTrigger);

interface DefectCardProps {
  item: DefectMeta;
  onSelect: () => void;
}

function DefectCard({ item, onSelect }: DefectCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 50 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const sev = SEVERITY_STYLES[item.severity];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x: px, y: py });

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const rx = ((py - 50) / 50) * -4.5;
      const ry = ((px - 50) / 50) * 5.5;
      setTilt({ rx, ry });
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor="true"
      data-cursor-label="TEST"
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
        transition: hovered
          ? 'transform 0.14s ease-out'
          : 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`defect-bento-card relative group rounded-3xl p-[1px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22E4FF] ${item.spanClass}`}
    >
      {/* Cursor-following gradient border spotlight */}
      <div
        aria-hidden="true"
        style={{
          opacity: hovered ? 1 : 0.35,
          background: hovered
            ? `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(34, 228, 255, 0.65), rgba(237, 235, 230, 0.12) 48%, transparent 72%)`
            : 'linear-gradient(145deg, rgba(237,235,230,0.12), rgba(237,235,230,0.03))',
          transition: 'opacity 0.28s ease',
        }}
        className="absolute inset-0 rounded-3xl pointer-events-none"
      />

      {/* Inner card surface */}
      <div className="relative h-full rounded-[23px] bg-[#0B0F17] p-5 sm:p-6 flex flex-col justify-between gap-5 overflow-hidden">
        {/* Soft inner spotlight */}
        <div
          aria-hidden="true"
          style={{
            opacity: hovered ? 1 : 0,
            background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, rgba(34, 228, 255, 0.09), transparent 70%)`,
            transition: 'opacity 0.3s ease',
          }}
          className="pointer-events-none absolute inset-0"
        />

        <div className="relative z-10">
          <DefectSwatch type={item.type} hovered={hovered} />
        </div>

        <div className="relative z-10 flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-xl font-semibold text-[#EDEBE6] tracking-tight">
              {item.label}
            </h3>
            <span
              style={{ color: sev.color }}
              className="font-mono text-xs font-medium whitespace-nowrap shrink-0"
            >
              {sev.label} severity
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[#8B95A5]">
            {item.shortDesc}
          </p>

          <div className="pt-2 mt-1 border-t border-white/[0.06] flex items-center justify-between font-mono text-[11px] text-[#EDEBE6]/55">
            <span>{item.weaveImpact}</span>
            <span className="text-[#22E4FF]/80 group-hover:translate-x-0.5 transition-transform">
              Test in scanner →
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface DefectGridProps {
  onNavigateDetect: () => void;
}

export function DefectGrid({ onNavigateDetect }: DefectGridProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.defect-bento-card',
        { opacity: 0, y: 42, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="defects"
      ref={sectionRef}
      className="relative py-24 sm:py-32 bg-[#07090D]"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#22E4FF] mb-3">
            Defect Taxonomy
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#EDEBE6] [text-wrap:balance]">
            Eight textile flaws, mapped to the thread.
          </h2>
          <p className="mt-4 text-base text-[#8B95A5] leading-relaxed">
            Hover any specimen swatch to inspect how each structural or surface anomaly behaves
            under optical load.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-5">
          {DEFECT_CATALOG.map((item) => (
            <DefectCard key={item.type} item={item} onSelect={onNavigateDetect} />
          ))}
        </div>
      </div>
    </section>
  );
}
