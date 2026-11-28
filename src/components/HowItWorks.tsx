import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WORKFLOW_SAMPLE_IMAGE } from '../types/defect';

gsap.registerPlugin(ScrollTrigger);

interface StepSpec {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  specNote: string;
}

const STEPS: StepSpec[] = [
  {
    number: '01',
    title: 'Upload Swatch',
    subtitle: 'Raw Optical Capture',
    description:
      'Drop any macro textile photograph or line-scan frame. LoomSight ingests JPG, PNG, and WebP swatches without pre-cropping or manual calibration.',
    specNote: 'Auto white-balance & weave-angle normalization',
  },
  {
    number: '02',
    title: 'Analyze Weave',
    subtitle: 'Multi-Scale Feature Grid',
    description:
      'Our vision encoder maps warp and weft frequency harmonics across the surface, flagging local discontinuities, tonal anomalies, and tension shifts.',
    specNote: 'Sub-millimeter spatial grid & spectral scan sweep',
  },
  {
    number: '03',
    title: 'Detect & Classify',
    subtitle: 'Calibrated Defect Localization',
    description:
      'Every anomaly is locked with normalized bounding boxes, severity classification, confidence scores, and an exportable quality verdict.',
    specNote: '8 defect classes · instant pass/fail scoring',
  },
];

// Calibrated to actual defects visible in workflow_fabric_sample_1795845446896.jpg
const DEMO_BOXES = [
  {
    id: 'wf-1',
    label: 'Broken Yarn',
    confidence: '97%',
    severity: 'High',
    color: '#FF4D5E',
    // [ymin, xmin, ymax, xmax] normalized 0-1000
    top: '34.5%',
    left: '49%',
    width: '22%',
    height: '24%',
  },
  {
    id: 'wf-2',
    label: 'Stain / Abrasion',
    confidence: '91%',
    severity: 'Medium',
    color: '#FFB020',
    top: '56%',
    left: '10%',
    width: '26%',
    height: '29%',
  },
];

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const scanBarRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setActiveStep(2);
      setScrollProgress(1);
      return;
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const trigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: '+=210%',
        pin: pinRef.current,
        scrub: 0.45,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          setScrollProgress(p);
          if (progressLineRef.current) {
            progressLineRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
          }
          if (scanBarRef.current) {
            const localScan = Math.min(1, Math.max(0, (p - 0.25) / 0.45));
            scanBarRef.current.style.transform = `translateY(${localScan * 440}%)`;
          }
          if (p < 0.34) {
            setActiveStep(0);
          } else if (p < 0.68) {
            setActiveStep(1);
          } else {
            setActiveStep(2);
          }
        },
      });

      return () => trigger.kill();
    });

    return () => mm.revert();
  }, []);

  const gridOpacity = activeStep === 1 ? 1 : activeStep === 2 ? 0.38 : 0;
  const boxesVisible = activeStep === 2;

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative bg-[#07090D] weave-grid-bg"
    >
      <div
        ref={pinRef}
        className="min-h-screen flex items-center py-20 lg:py-0"
      >
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-8">
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 lg:mb-14">
            <div>
              <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#22E4FF] mb-3">
                Inspection Pipeline
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#EDEBE6] [text-wrap:balance]">
                From raw weave to verified verdict.
              </h2>
            </div>

            {/* Interactive step switcher (also works on mobile/tablet without pin) */}
            <div className="flex items-center gap-2">
              {STEPS.map((step, idx) => (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => {
                    setActiveStep(idx);
                    setScrollProgress((idx + 1) / STEPS.length);
                  }}
                  className={`px-3.5 py-2 rounded-xl font-mono text-xs tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    activeStep === idx
                      ? 'bg-[#22E4FF]/15 text-[#22E4FF] border border-[#22E4FF]/45'
                      : 'bg-white/[0.03] text-[#8B95A5] border border-white/[0.08] hover:text-[#EDEBE6]'
                  }`}
                  data-cursor="true"
                >
                  {step.number} · {step.title.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* 2-Column Pinned Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Progress Thread + Crossfading Step Copy */}
            <div className="lg:col-span-5 flex gap-6 sm:gap-8">
              {/* Vertical Progress Thread */}
              <div className="relative flex flex-col items-center py-2 shrink-0">
                <div className="w-[2px] h-64 sm:h-72 bg-white/10 rounded-full overflow-hidden relative">
                  <div
                    ref={progressLineRef}
                    style={{
                      transform: `scaleY(${Math.max(0.08, scrollProgress)})`,
                    }}
                    className="absolute inset-x-0 top-0 h-full origin-top bg-gradient-to-b from-[#22E4FF] via-[#22E4FF] to-[#EDEBE6] shadow-[0_0_12px_rgba(34,228,255,0.8)] transition-transform duration-150"
                  />
                </div>
                <span className="mt-4 font-mono text-[11px] tabular-nums text-[#22E4FF]">
                  {STEPS[activeStep].number}/03
                </span>
              </div>

              {/* Step Content */}
              <div className="flex-1 min-h-[260px] flex flex-col justify-between">
                <div className="space-y-6">
                  {STEPS.map((step, idx) => {
                    const isActive = idx === activeStep;
                    return (
                      <button
                        key={step.number}
                        type="button"
                        onClick={() => {
                          setActiveStep(idx);
                          setScrollProgress((idx + 1) / STEPS.length);
                        }}
                        className={`w-full text-left transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] rounded-2xl p-4 -mx-4 ${
                          isActive
                            ? 'opacity-100 bg-white/[0.03] border border-white/[0.08]'
                            : 'opacity-40 hover:opacity-70 border border-transparent'
                        }`}
                        data-cursor="true"
                      >
                        <div className="flex items-baseline gap-3">
                          <span className="font-mono text-xs tabular-nums text-[#22E4FF]">
                            {step.number}.
                          </span>
                          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#EDEBE6]">
                            {step.title}
                          </h3>
                        </div>

                        <div
                          className={`grid transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            isActive ? 'grid-rows-[1fr] mt-2.5' : 'grid-rows-[0fr]'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <p className="text-sm leading-relaxed text-[#EDEBE6]/72">
                              {step.description}
                            </p>
                            <p className="mt-3 font-mono text-xs text-[#22E4FF]/85">
                              {step.specNote}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Transforming Optical Fabric Stage */}
            <div className="lg:col-span-7">
              <div className="glass-panel rounded-3xl p-4 sm:p-5">
                {/* Top specimen header */}
                <div className="flex items-center justify-between gap-4 pb-3.5 mb-3.5 border-b border-white/[0.08] font-mono text-xs text-[#8B95A5]">
                  <span>Specimen · Herringbone Wool 280 gsm</span>
                  <span className="text-[#22E4FF] tabular-nums">
                    Stage {STEPS[activeStep].number} — {STEPS[activeStep].subtitle}
                  </span>
                </div>

                {/* Fabric image + animated overlays */}
                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#0A0D13] border border-white/[0.07]">
                  <img
                    src={WORKFLOW_SAMPLE_IMAGE}
                    alt="Charcoal herringbone wool fabric undergoing three-stage optical defect inspection"
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      activeStep === 0
                        ? 'scale-[1.03]'
                        : activeStep === 1
                          ? 'scale-[1.01] contrast-[1.08]'
                          : 'scale-100'
                    }`}
                  />

                  {/* Stage 02: Precision Optical Grid Overlay */}
                  <div
                    aria-hidden="true"
                    style={{ opacity: gridOpacity }}
                    className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  >
                    <div
                      className="absolute inset-0"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(34,228,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,228,255,0.22) 1px, transparent 1px)',
                        backgroundSize: '40px 40px',
                      }}
                    />
                    {/* Corner viewfinder brackets */}
                    <span className="absolute top-4 left-4 w-7 h-7 border-t-2 border-l-2 border-[#22E4FF]" />
                    <span className="absolute top-4 right-4 w-7 h-7 border-t-2 border-r-2 border-[#22E4FF]" />
                    <span className="absolute bottom-4 left-4 w-7 h-7 border-b-2 border-l-2 border-[#22E4FF]" />
                    <span className="absolute bottom-4 right-4 w-7 h-7 border-b-2 border-r-2 border-[#22E4FF]" />
                  </div>

                  {/* Stage 02: Sweeping Cyan Scan Laser */}
                  <div
                    ref={scanBarRef}
                    aria-hidden="true"
                    style={{ opacity: activeStep === 1 ? 1 : 0 }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-20 transition-opacity duration-300"
                  >
                    <div className="h-[2px] w-full bg-[#22E4FF] shadow-[0_0_24px_4px_rgba(34,228,255,0.85)]" />
                    <div className="h-16 w-full bg-gradient-to-b from-[#22E4FF]/28 to-transparent" />
                  </div>

                  {/* Stage 03: Animated Defect Bounding Boxes */}
                  {DEMO_BOXES.map((box, idx) => (
                    <div
                      key={box.id}
                      style={{
                        top: box.top,
                        left: box.left,
                        width: box.width,
                        height: box.height,
                        borderColor: box.color,
                        boxShadow: boxesVisible
                          ? `0 0 22px -4px ${box.color}88, inset 0 0 18px -6px ${box.color}55`
                          : 'none',
                        transitionDelay: `${idx * 120}ms`,
                      }}
                      className={`pointer-events-none absolute rounded-lg border-2 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        boxesVisible
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-110'
                      }`}
                    >
                      <div
                        style={{ backgroundColor: box.color }}
                        className="absolute -top-6 left-0 px-2 py-0.5 rounded text-[11px] font-mono font-semibold text-[#07090D] whitespace-nowrap shadow-md"
                      >
                        {box.label} · {box.confidence}
                      </div>
                    </div>
                  ))}

                  {/* Bottom telemetry strip */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 px-4 py-3 bg-gradient-to-t from-[#07090D]/90 via-[#07090D]/55 to-transparent flex items-center justify-between font-mono text-[11px] text-[#EDEBE6]/80">
                    <span className="tabular-nums">
                      {activeStep === 0 && 'Input Tensor: 1280 × 960 px · RGB'}
                      {activeStep === 1 && 'Weave Harmonic Scan · Warp 48/cm · Weft 44/cm'}
                      {activeStep === 2 && '2 Anomalies Localized · Quality Score 58 / 100'}
                    </span>
                    <span
                      className={`font-semibold ${
                        activeStep === 2 ? 'text-[#FF4D5E]' : 'text-[#22E4FF]'
                      }`}
                    >
                      {activeStep === 0 && 'RAW'}
                      {activeStep === 1 && 'SCANNING'}
                      {activeStep === 2 && 'FAIL'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
