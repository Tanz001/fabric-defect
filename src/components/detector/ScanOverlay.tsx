import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface ScanOverlayProps {
  progress: number; // 0 to 100
}

const LOG_STAGES = [
  { threshold: 0, text: 'Preprocessing swatch tensor & white-balance...' },
  { threshold: 24, text: 'Extracting warp and weft frequency features...' },
  { threshold: 52, text: 'Running Gemini Vision detection model...' },
  { threshold: 78, text: 'Classifying anomalies & calibrating coordinates...' },
];

export function ScanOverlay({ progress }: ScanOverlayProps) {
  const [typedChars, setTypedChars] = useState(0);

  const activeStageIndex = LOG_STAGES.reduce(
    (acc, stage, idx) => (progress >= stage.threshold ? idx : acc),
    0
  );
  const currentMessage = LOG_STAGES[activeStageIndex].text;

  useEffect(() => {
    setTypedChars(0);
    const interval = window.setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= currentMessage.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 2;
      });
    }, 22);
    return () => window.clearInterval(interval);
  }, [currentMessage]);

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.min(100, Math.max(0, Math.round(progress)));
  const dashOffset = circumference * (1 - clampedProgress / 100);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      aria-live="polite"
      className="absolute inset-0 z-30 overflow-hidden rounded-xl bg-[#07090D]/35"
    >
      {/* Calibrated optical grid overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-65"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(34,228,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,228,255,0.18) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Sweeping cyan laser beam with optical glow trail */}
      <motion.div
        aria-hidden="true"
        initial={{ top: '-12%' }}
        animate={{ top: '104%' }}
        transition={{
          duration: 1.65,
          repeat: Infinity,
          ease: [0.4, 0, 0.2, 1],
        }}
        className="absolute inset-x-0 h-24 pointer-events-none"
      >
        <div className="h-20 w-full bg-gradient-to-t from-[#22E4FF]/35 via-[#22E4FF]/10 to-transparent" />
        <div className="h-[2.5px] w-full bg-[#22E4FF] shadow-[0_0_24px_4px_rgba(34,228,255,0.95)]" />
      </motion.div>

      {/* Animated corner reticle brackets */}
      <motion.span
        initial={{ opacity: 0, scale: 1.2 }}
        animate={{ opacity: 1, scale: 1 }}
        className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-[#22E4FF]"
      />
      <motion.span
        initial={{ opacity: 0, scale: 1.2 }}
        animate={{ opacity: 1, scale: 1 }}
        className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-[#22E4FF]"
      />
      <motion.span
        initial={{ opacity: 0, scale: 1.2 }}
        animate={{ opacity: 1, scale: 1 }}
        className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-[#22E4FF]"
      />
      <motion.span
        initial={{ opacity: 0, scale: 1.2 }}
        animate={{ opacity: 1, scale: 1 }}
        className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-[#22E4FF]"
      />

      {/* Centered circular progress ring + live terminal stage readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
        <div className="rounded-2xl bg-[#07090D]/88 border border-[#22E4FF]/35 px-6 py-5 shadow-[0_20px_60px_rgba(0,0,0,0.8)] max-w-md w-full">
          <div className="flex items-center gap-5">
            {/* Circular SVG progress ring */}
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="rgba(237, 235, 230, 0.12)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="#22E4FF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{ transition: 'stroke-dashoffset 0.2s ease-out' }}
                />
              </svg>
              <span className="absolute font-mono text-xs font-semibold tabular-nums text-[#EDEBE6]">
                {clampedProgress}%
              </span>
            </div>

            {/* Monospace stage readout */}
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#22E4FF]">
                Optical Inspection Active
              </p>
              <p className="mt-1.5 font-mono text-xs sm:text-[13px] text-[#EDEBE6] leading-snug min-h-[2.4em]">
                {currentMessage.slice(0, typedChars)}
                <span className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-[#22E4FF] animate-pulse" />
              </p>
            </div>
          </div>

          {/* Completed stages log */}
          <div className="mt-3.5 pt-3 border-t border-white/[0.08] space-y-1 font-mono text-[11px]">
            {LOG_STAGES.slice(0, activeStageIndex).map((stage) => (
              <div key={stage.text} className="flex items-center justify-between text-[#2BE3A0]/85">
                <span className="truncate pr-3">{stage.text.replace('...', '')}</span>
                <span className="shrink-0">OK</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
