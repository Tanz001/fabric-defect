import { ArrowUpRight } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

interface CTAProps {
  onNavigateDetect: () => void;
}

export function CTA({ onNavigateDetect }: CTAProps) {
  return (
    <section className="relative py-28 sm:py-36 bg-[#07090D] overflow-hidden">
      {/* Subtle looping woven SVG thread backdrop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 420"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-40"
      >
        <defs>
          <linearGradient id="cta-thread-a" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22E4FF" stopOpacity="0" />
            <stop offset="50%" stopColor="#22E4FF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#22E4FF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[60, 120, 180, 240, 300, 360].map((y, idx) => (
          <path
            key={y}
            d={`M -100 ${y} Q 250 ${y - 36}, 600 ${y} T 1300 ${y}`}
            fill="none"
            stroke="url(#cta-thread-a)"
            strokeWidth="1"
            strokeDasharray="12 10"
            style={{
              opacity: 0.35 + (idx % 3) * 0.18,
            }}
            className="animate-dash-march"
          />
        ))}
      </svg>

      {/* Soft central glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[260px] rounded-full bg-[#22E4FF]/[0.09] blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-6 sm:px-8 text-center">
        <p className="font-mono text-xs tracking-[0.24em] uppercase text-[#22E4FF] mb-5">
          Zero-Defect Assurance
        </p>

        <h2 className="font-display font-semibold text-[#EDEBE6] tracking-[-0.03em] leading-[0.98] text-[clamp(2.75rem,6.5vw,5.5rem)] [text-wrap:balance]">
          Flawless fabric starts here.
        </h2>

        <p className="mt-6 max-w-lg mx-auto text-base sm:text-lg text-[#8B95A5] leading-relaxed">
          Inspect your next textile lot directly in the browser with structured AI bounding boxes
          and instant PNG reporting.
        </p>

        <div className="mt-10 flex justify-center">
          <MagneticButton
            onClick={onNavigateDetect}
            className="group gap-2.5 px-8 py-4 rounded-2xl text-sm font-semibold bg-[#22E4FF] text-[#07090D] shadow-[0_0_44px_-6px_rgba(34,228,255,0.75)] hover:bg-[#5AEBFF] hover:shadow-[0_0_56px_-4px_rgba(34,228,255,0.95)]"
            cursorLabel="SCAN"
          >
            <span>Inspect a Swatch Now</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
