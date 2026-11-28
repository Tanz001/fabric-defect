import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const threadPathRef = useRef<SVGPathElement>(null);
  const weaveRef = useRef<SVGGElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(false);
      onComplete();
      return;
    }

    const ctx = gsap.context(() => {
      const thread = threadPathRef.current;
      const threadLength = thread ? thread.getTotalLength() : 900;

      if (thread) {
        gsap.set(thread, {
          strokeDasharray: threadLength,
          strokeDashoffset: threadLength,
        });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          setVisible(false);
          onComplete();
        },
      });

      tl.to(thread, {
        strokeDashoffset: 0,
        duration: 0.95,
        ease: 'power3.inOut',
      })
        .to(
          progressBarRef.current,
          {
            scaleX: 1,
            duration: 1.05,
            ease: 'power3.inOut',
          },
          0
        )
        .fromTo(
          weaveRef.current,
          { opacity: 0, scale: 0.82 },
          { opacity: 1, scale: 1, duration: 0.45, ease: 'expo.out' },
          0.62
        )
        .fromTo(
          wordmarkRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' },
          0.74
        )
        .to([weaveRef.current, wordmarkRef.current, thread, progressBarRef.current], {
          opacity: 0,
          duration: 0.25,
          ease: 'power2.in',
        }, 1.38)
        .to(
          topCurtainRef.current,
          {
            yPercent: -100,
            duration: 0.72,
            ease: 'expo.inOut',
          },
          1.52
        )
        .to(
          bottomCurtainRef.current,
          {
            yPercent: 100,
            duration: 0.72,
            ease: 'expo.inOut',
          },
          1.52
        );
    }, rootRef);

    return () => ctx.revert();
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none select-none overflow-hidden"
    >
      {/* Top & bottom split curtains */}
      <div
        ref={topCurtainRef}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#07090D] border-b border-[#22E4FF]/15"
      />
      <div
        ref={bottomCurtainRef}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#07090D] border-t border-[#22E4FF]/15"
      />

      {/* Center weaving thread & logo */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
        <svg
          viewBox="0 0 640 160"
          className="w-full max-w-[540px] h-auto overflow-visible"
          fill="none"
        >
          <defs>
            <linearGradient id="preloader-thread-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22E4FF" stopOpacity="0.1" />
              <stop offset="50%" stopColor="#22E4FF" stopOpacity="1" />
              <stop offset="100%" stopColor="#EDEBE6" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Horizontal weaving thread */}
          <path
            ref={threadPathRef}
            d="M 10 80 C 90 80, 115 36, 175 80 C 235 124, 260 36, 320 80 C 380 124, 405 36, 465 80 C 525 124, 550 80, 630 80"
            stroke="url(#preloader-thread-grad)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Woven LoomSight optical reticle emblem */}
          <g ref={weaveRef} transform="translate(320, 80)" opacity="0">
            <rect
              x="-24"
              y="-24"
              width="48"
              height="48"
              rx="10"
              fill="#07090D"
              stroke="#22E4FF"
              strokeWidth="1.5"
            />
            <line x1="-14" y1="-6" x2="14" y2="-6" stroke="#EDEBE6" strokeWidth="1.5" />
            <line x1="-14" y1="6" x2="14" y2="6" stroke="#EDEBE6" strokeWidth="1.5" />
            <line x1="-6" y1="-14" x2="-6" y2="14" stroke="#22E4FF" strokeWidth="1.5" />
            <line x1="6" y1="-14" x2="6" y2="14" stroke="#22E4FF" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="3" fill="#22E4FF" />
          </g>
        </svg>

        <div ref={wordmarkRef} className="mt-2 text-center opacity-0">
          <span className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#EDEBE6]">
            Loom<span className="text-[#22E4FF]">Sight</span>
          </span>
        </div>

        <div className="mt-6 w-40 h-[1px] bg-white/10 overflow-hidden">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left scale-x-0 bg-[#22E4FF]"
          />
        </div>
      </div>
    </div>
  );
}
