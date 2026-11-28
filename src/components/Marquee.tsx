import { useEffect, useRef } from 'react';

const DEFECT_NAMES = [
  'Hole',
  'Stain',
  'Broken Yarn',
  'Slub',
  'Weft Bar',
  'Oil Spot',
  'Missing Thread',
  'Color Bleed',
];

export function Marquee() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let offset = 0;
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;
    let direction = 1;
    let lastTime = performance.now();
    let rafId = 0;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      if (Math.abs(delta) > 0.5) {
        direction = delta > 0 ? 1 : -1;
        scrollBoost = Math.min(280, scrollBoost + Math.abs(delta) * 2.2);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Decay velocity boost smoothly
      scrollBoost *= Math.exp(-4.5 * dt);

      const baseSpeed = 48; // px/sec
      const speed = (baseSpeed + scrollBoost) * direction;
      offset -= speed * dt;

      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        if (offset <= -halfWidth) offset += halfWidth;
        if (offset > 0) offset -= halfWidth;
      }

      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const renderGroup = (groupIndex: number) => (
    <div key={groupIndex} className="flex items-center shrink-0">
      {DEFECT_NAMES.map((name, idx) => (
        <div key={`${groupIndex}-${idx}`} className="flex items-center shrink-0">
          <span className="marquee-stroke font-display font-semibold text-4xl sm:text-6xl lg:text-7xl tracking-[-0.025em] uppercase px-6 sm:px-9 select-none">
            {name}
          </span>
          <span
            aria-hidden="true"
            className="w-2 h-2 rotate-45 border border-[#22E4FF]/50 shrink-0"
          />
        </div>
      ))}
    </div>
  );

  return (
    <section
      aria-label="Detectable fabric defect classes"
      className="relative py-10 sm:py-14 border-y border-white/[0.07] bg-[#07090D] overflow-hidden"
    >
      {/* Edge fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-32 z-10 bg-gradient-to-r from-[#07090D] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-32 z-10 bg-gradient-to-l from-[#07090D] to-transparent"
      />

      <div ref={trackRef} className="flex w-max will-change-transform">
        {renderGroup(0)}
        {renderGroup(1)}
      </div>
    </section>
  );
}
