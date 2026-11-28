import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'how-it-works', label: 'How it works' },
  { id: 'defects', label: 'Defects' },
  { id: 'detect', label: 'Detect' },
  { id: 'tech', label: 'Tech' },
];

export function Navbar({ onNavigate }: NavbarProps) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, currentY / docHeight)) : 0;

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      setScrolled(currentY > 40);

      if (currentY > 120 && currentY > lastScrollY.current + 6) {
        setHidden(true);
        setMobileOpen(false);
      } else if (currentY < lastScrollY.current - 6 || currentY <= 80) {
        setHidden(false);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* Scroll-linked cyan thread progress bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-[70] bg-white/[0.04] pointer-events-none"
      >
        <div
          ref={progressRef}
          className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#22E4FF]/50 via-[#22E4FF] to-[#EDEBE6] shadow-[0_0_10px_rgba(34,228,255,0.75)] will-change-transform"
        />
      </div>

      {/* Floating glass navbar */}
      <header
        className={`fixed top-3 left-0 right-0 z-[60] px-4 sm:px-6 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          hidden ? '-translate-y-28' : 'translate-y-0'
        }`}
      >
        <div
          className={`mx-auto max-w-5xl rounded-2xl px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8 transition-colors duration-300 ${
            scrolled
              ? 'bg-[#0B0F17]/90 border border-white/10 shadow-[0_18px_48px_-18px_rgba(0,0,0,0.85)]'
              : 'bg-[#0B0F17]/75 border border-white/[0.07]'
          }`}
        >
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('hero');
            }}
            className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-[#EDEBE6] whitespace-nowrap shrink-0"
            data-cursor="true"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect
                x="2.5"
                y="2.5"
                width="19"
                height="19"
                rx="5"
                stroke="#22E4FF"
                strokeOpacity="0.7"
                strokeWidth="1.4"
              />
              <line x1="6.5" y1="9.5" x2="17.5" y2="9.5" stroke="#EDEBE6" strokeWidth="1.4" />
              <line x1="6.5" y1="14.5" x2="17.5" y2="14.5" stroke="#EDEBE6" strokeWidth="1.4" />
              <line x1="9.5" y1="6.5" x2="9.5" y2="17.5" stroke="#22E4FF" strokeWidth="1.4" />
              <line x1="14.5" y1="6.5" x2="14.5" y2="17.5" stroke="#22E4FF" strokeWidth="1.4" />
            </svg>
            <span>
              Loom<span className="text-[#22E4FF]">Sight</span>
            </span>
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className="relative py-1 text-sm font-medium text-[#EDEBE6]/75 hover:text-[#EDEBE6] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-full after:origin-left after:scale-x-0 after:bg-[#22E4FF] after:transition-transform after:duration-200 hover:after:scale-x-100"
                data-cursor="true"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <MagneticButton
              onClick={() => handleLinkClick('detect')}
              className="hidden sm:inline-flex px-4 py-2 rounded-xl text-xs font-semibold tracking-wide bg-[#22E4FF] text-[#07090D] shadow-[0_0_24px_-4px_rgba(34,228,255,0.65)] hover:bg-[#52ECFF] hover:shadow-[0_0_32px_-2px_rgba(34,228,255,0.85)]"
              cursorLabel="SCAN"
            >
              Try Detection
            </MagneticButton>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-white/10 text-[#EDEBE6] hover:border-[#22E4FF]/50 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Compact mobile dropdown */}
        {mobileOpen && (
          <div className="md:hidden mx-auto max-w-5xl mt-2 rounded-2xl bg-[#0B0F17]/95 border border-white/10 p-4 flex flex-col gap-2 shadow-2xl">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-[#EDEBE6]/85 hover:text-[#EDEBE6] hover:bg-white/5 transition-colors"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleLinkClick('detect')}
              className="mt-1 w-full py-2.5 rounded-xl text-sm font-semibold bg-[#22E4FF] text-[#07090D]"
            >
              Try Detection
            </button>
          </div>
        )}
      </header>
    </>
  );
}
