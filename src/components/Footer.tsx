import { ArrowUp } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

interface FooterProps {
  onBackToTop: () => void;
}

export function Footer({ onBackToTop }: FooterProps) {
  return (
    <footer className="relative bg-[#07090D] border-t border-white/[0.08] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-6 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        {/* Project & Academic Identity */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-semibold text-[#EDEBE6]">
              Loom<span className="text-[#22E4FF]">Sight</span>
            </span>
            <span aria-hidden="true" className="text-white/20">
              ·
            </span>
            <span className="text-sm text-[#EDEBE6]/75">
              Semester Project – Fabric Defect Detection System
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-[#8B95A5]">
            <span>Student Name Placeholder</span>
            <span aria-hidden="true">·</span>
            <span>React · TypeScript · Three.js · GSAP · Lenis · Gemini Vision</span>
          </div>
        </div>

        {/* Back-to-top woven thread button */}
        <MagneticButton
          onClick={onBackToTop}
          ariaLabel="Scroll back to top of page"
          cursorLabel="TOP"
          className="group gap-3 px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#22E4FF]/55 text-xs font-mono text-[#EDEBE6]/85 hover:text-[#22E4FF]"
        >
          <span className="w-6 h-[1.5px] bg-gradient-to-r from-transparent to-[#22E4FF] transition-all duration-300 group-hover:w-8" />
          <span>Back to top</span>
          <ArrowUp className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
        </MagneticButton>
      </div>
    </footer>
  );
}
