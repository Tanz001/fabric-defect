import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Play } from 'lucide-react';
import { HeroFabricCanvas } from './HeroFabricCanvas';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  ready: boolean;
  onNavigate: (sectionId: string) => void;
}

const HERO_STATS = [
  { value: '98.4%', label: 'Detection accuracy' },
  { value: '<2s', label: 'Inference speed' },
  { value: '8', label: 'Defect classes' },
];

export function Hero({ ready, onNavigate }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const linesRef = useRef<HTMLSpanElement[]>([]);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const threadScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      gsap.set([linesRef.current, subRef.current, ctaRef.current, statsRef.current], {
        opacity: 1,
        y: 0,
      });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      tl.fromTo(
        linesRef.current,
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1.05, stagger: 0.12 }
      )
        .fromTo(
          subRef.current,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85 },
          '-=0.62'
        )
        .fromTo(
          ctaRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8 },
          '-=0.58'
        )
        .fromTo(
          statsRef.current?.children ?? [],
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, stagger: 0.09 },
          '-=0.5'
        );

      // Subtle scroll parallax on floating stat chips
      gsap.to(statsRef.current, {
        y: -42,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Thread scroll indicator gentle loop
      if (threadScrollRef.current) {
        gsap.fromTo(
          threadScrollRef.current,
          { yPercent: -100 },
          {
            yPercent: 200,
            duration: 1.9,
            ease: 'power2.inOut',
            repeat: -1,
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [ready]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100svh] flex flex-col justify-center overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-20"
    >
      {/* Interactive Three.js woven fabric shader */}
      <HeroFabricCanvas />

      {/* Bottom gradient blend into canvas ink */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#07090D] via-[#07090D]/70 to-transparent"
      />

      {/* Main editorial content */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-8">
        <div className="max-w-4xl">
          <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#22E4FF] mb-6">
            Optical Textile Quality Inspection
          </p>

          <h1 className="font-display font-semibold text-[#EDEBE6] tracking-[-0.03em] leading-[0.96] text-[clamp(3rem,7.8vw,6.75rem)] [text-wrap:balance]">
            <span className="block overflow-hidden pb-1">
              <span
                ref={(el) => {
                  if (el) linesRef.current[0] = el;
                }}
                className="block opacity-0 will-change-transform"
              >
                See every flaw.
              </span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span
                ref={(el) => {
                  if (el) linesRef.current[1] = el;
                }}
                className="block opacity-0 will-change-transform text-[#EDEBE6]/90"
              >
                Before it <span className="text-[#22E4FF]">ships.</span>
              </span>
            </span>
          </h1>

          <p
            ref={subRef}
            className="mt-7 max-w-xl text-base sm:text-lg leading-relaxed text-[#EDEBE6]/72 opacity-0"
          >
            AI-powered fabric defect detection in seconds. Drop a macro textile scan to localize
            holes, broken yarns, stains, and weave anomalies with calibrated bounding boxes.
          </p>

          <div
            ref={ctaRef}
            className="mt-10 flex flex-wrap items-center gap-4 opacity-0"
          >
            <MagneticButton
              onClick={() => onNavigate('detect')}
              className="group gap-2.5 px-7 py-3.5 rounded-2xl text-sm font-semibold bg-[#22E4FF] text-[#07090D] shadow-[0_0_38px_-6px_rgba(34,228,255,0.7)] hover:bg-[#5AEBFF] hover:shadow-[0_0_48px_-4px_rgba(34,228,255,0.9)]"
              cursorLabel="UPLOAD"
            >
              <span>Upload Fabric</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </MagneticButton>

            <MagneticButton
              onClick={() => onNavigate('how-it-works')}
              className="gap-2.5 px-6 py-3.5 rounded-2xl text-sm font-medium text-[#EDEBE6] bg-[#0B0F17]/80 border border-white/14 hover:border-[#22E4FF]/55 hover:bg-[#0E1522]/90"
              cursorLabel="VIEW"
            >
              <Play className="w-3.5 h-3.5 text-[#22E4FF]" />
              <span>Watch How It Works</span>
            </MagneticButton>
          </div>
        </div>

        {/* Parallax optical telemetry readouts */}
        <div
          ref={statsRef}
          className="mt-16 sm:mt-20 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl"
        >
          {HERO_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-[#0B0F17]/82 border border-white/[0.09] px-5 py-4 flex items-baseline justify-between sm:flex-col sm:gap-1"
            >
              <span className="font-mono text-2xl sm:text-[1.65rem] font-semibold tabular-nums text-[#EDEBE6]">
                {stat.value}
              </span>
              <span className="text-xs text-[#8B95A5] tracking-wide">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Thread scroll indicator dropping down */}
      <button
        type="button"
        onClick={() => onNavigate('how-it-works')}
        aria-label="Scroll down to How It Works"
        className="hidden sm:flex flex-col items-center gap-3 absolute bottom-7 right-8 z-10 text-[#8B95A5] hover:text-[#22E4FF] transition-colors"
        data-cursor="true"
      >
        <span className="font-mono text-[10px] tracking-[0.26em] uppercase [writing-mode:vertical-rl]">
          Scroll
        </span>
        <span className="relative w-[1.5px] h-14 bg-white/12 overflow-hidden rounded-full">
          <span
            ref={threadScrollRef}
            className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-transparent via-[#22E4FF] to-[#EDEBE6]"
          />
        </span>
      </button>
    </section>
  );
}
