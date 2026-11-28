import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Scan, Cpu, SlidersHorizontal, Zap } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface TechCard {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  spec: string;
  icon: typeof Scan;
}

const TECH_CARDS: TechCard[] = [
  {
    index: '01',
    title: 'Computer Vision',
    subtitle: 'Periodic Weave Decomposition',
    description:
      'Spatial frequency analysis isolates regular warp-and-weft periodicity from structural breaks, ensuring fine diagonal twills and herringbone patterns are never confused for defects.',
    spec: '2D Gabor & Frequency Filter Banks',
    icon: Scan,
  },
  {
    index: '02',
    title: 'Deep Learning',
    subtitle: 'Multi-Scale Localization (CNN / YOLO)',
    description:
      'Single-pass feature pyramids regress tight bounding boxes and multi-class defect probabilities simultaneously across micro pinholes and broad dye-bleed regions.',
    spec: 'Anchor-Free Bounding Box Regression',
    icon: Cpu,
  },
  {
    index: '03',
    title: 'Image Preprocessing',
    subtitle: 'Photometric Normalization',
    description:
      'Automatic illumination flattening, gamma compensation, and weave-orientation invariance stabilize inference across studio flatbeds and factory line-scan cameras.',
    spec: 'Adaptive CLAHE · RGB Tensor Alignment',
    icon: SlidersHorizontal,
  },
  {
    index: '04',
    title: 'Real-Time Inference',
    subtitle: 'Sub-2s Inspection Pipeline',
    description:
      'Structured JSON schema decoding streams calibrated normalized coordinates, severity scores, and pass/fail verdicts directly to the operator console in under two seconds.',
    spec: 'Gemini Vision · Deterministic Schema',
    icon: Zap,
  },
];

const PIPELINE_NODES = [
  { id: 'input', x: 76, label: 'Input Image', detail: 'RGB Swatch · up to 4K' },
  { id: 'pre', x: 248, label: 'Preprocessing', detail: 'CLAHE & Lighting Norm' },
  { id: 'model', x: 420, label: 'Vision Model', detail: 'Feature Pyramid Scan' },
  { id: 'classify', x: 592, label: 'Classification', detail: '8 Classes · Box Regress' },
  { id: 'report', x: 764, label: 'Report', detail: 'Score + Annotated PNG' },
];

export function TechSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackWrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeNode, setActiveNode] = useState<string>('model');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const track = trackRef.current;
      const wrapper = trackWrapperRef.current;
      if (!track || !wrapper) return;

      const getDistance = () => Math.max(0, track.scrollWidth - wrapper.clientWidth + 48);

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrapper,
          start: 'top 16%',
          end: () => `+=${Math.max(480, getDistance() * 1.15)}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="tech"
      ref={sectionRef}
      className="relative py-24 sm:py-32 bg-[#07090D] overflow-hidden"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        {/* Heading */}
        <div className="max-w-2xl mb-14">
          <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#22E4FF] mb-3">
            Under The Hood
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#EDEBE6] [text-wrap:balance]">
            Engineered for millimeter precision at loom speed.
          </h2>
        </div>

        {/* Animated Architecture Pipeline Diagram */}
        <div className="glass-panel rounded-3xl p-5 sm:p-7 mb-16">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#8B95A5]">
              Inference Architecture Flow
            </span>
            <span className="font-mono text-xs text-[#22E4FF]">
              {PIPELINE_NODES.find((n) => n.id === activeNode)?.label} —{' '}
              {PIPELINE_NODES.find((n) => n.id === activeNode)?.detail}
            </span>
          </div>

          <div className="overflow-x-auto pb-2">
            <svg
              viewBox="0 0 840 132"
              className="w-full min-w-[640px] h-auto"
              role="img"
              aria-label="LoomSight architecture diagram from Input Image through Preprocessing, Vision Model, Defect Classification, to Report"
            >
              <defs>
                <linearGradient id="pipe-line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#22E4FF" stopOpacity="0.25" />
                  <stop offset="50%" stopColor="#22E4FF" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#2BE3A0" stopOpacity="0.7" />
                </linearGradient>
                <filter id="packet-glow">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Connecting rails */}
              <path
                id="pipeline-path"
                d="M 76 58 L 764 58"
                stroke="url(#pipe-line-grad)"
                strokeWidth="1.5"
                strokeDasharray="5 5"
                fill="none"
              />

              {/* Animated traveling data packets */}
              {[0, 1.35, 2.7].map((delay) => (
                <circle key={delay} r="3.8" fill="#22E4FF" filter="url(#packet-glow)">
                  <animateMotion
                    dur="4s"
                    begin={`${delay}s`}
                    repeatCount="indefinite"
                    path="M 76 58 L 764 58"
                  />
                </circle>
              ))}

              {/* Nodes */}
              {PIPELINE_NODES.map((node, idx) => {
                const isSelected = activeNode === node.id;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, 58)`}
                    onMouseEnter={() => setActiveNode(node.id)}
                    onClick={() => setActiveNode(node.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x="-64"
                      y="-24"
                      width="128"
                      height="48"
                      rx="12"
                      fill={isSelected ? 'rgba(34, 228, 255, 0.14)' : '#0B0F17'}
                      stroke={isSelected ? '#22E4FF' : 'rgba(237, 235, 230, 0.16)'}
                      strokeWidth={isSelected ? '1.6' : '1'}
                    />
                    <text
                      x="0"
                      y="-2"
                      textAnchor="middle"
                      fill={isSelected ? '#22E4FF' : '#EDEBE6'}
                      fontSize="11.5"
                      fontWeight="600"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {node.label}
                    </text>
                    <text
                      x="0"
                      y="14"
                      textAnchor="middle"
                      fill="#8B95A5"
                      fontSize="9.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      0{idx + 1} · Stage
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Horizontal-scroll tech cards */}
      <div ref={trackWrapperRef} className="mx-auto max-w-6xl px-6 sm:px-8">
        <div
          ref={trackRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-nowrap gap-5 lg:gap-6 will-change-transform"
        >
          {TECH_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.index}
                className="lg:w-[420px] shrink-0 glass-panel rounded-3xl p-7 sm:p-8 flex flex-col justify-between gap-8 hover:border-[#22E4FF]/35 transition-colors duration-300"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs tabular-nums text-[#22E4FF]">
                      {card.index}.
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-[#22E4FF]/10 border border-[#22E4FF]/25 flex items-center justify-center text-[#22E4FF]">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-[#EDEBE6] tracking-tight">
                    {card.title}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#22E4FF]/85">
                    {card.subtitle}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#8B95A5]">
                    {card.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.07] font-mono text-xs text-[#EDEBE6]/70">
                  {card.spec}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
