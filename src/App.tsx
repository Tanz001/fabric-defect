import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Preloader } from './components/Preloader';
import { Cursor } from './components/Cursor';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Marquee } from './components/Marquee';
import { HowItWorks } from './components/HowItWorks';
import { DefectGrid } from './components/DefectGrid';
import { Detector } from './components/detector/Detector';

const TechSection = lazy(() =>
  import('./components/TechSection').then((m) => ({ default: m.TechSection }))
);
const Stats = lazy(() =>
  import('./components/Stats').then((m) => ({ default: m.Stats }))
);
const CTA = lazy(() =>
  import('./components/CTA').then((m) => ({ default: m.CTA }))
);
const Footer = lazy(() =>
  import('./components/Footer').then((m) => ({ default: m.Footer }))
);

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger once lazy sections settle
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 650);

    return () => {
      window.clearTimeout(refreshTimer);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -20, duration: 1.25 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleBackToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.3 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
    window.requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  return (
    <div className="relative min-h-screen bg-[#07090D] text-[#EDEBE6]">
      {/* Faint global film-grain texture */}
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none fixed inset-0 z-[80]"
      />

      <Preloader onComplete={handlePreloaderComplete} />
      <Cursor />
      <Navbar onNavigate={handleNavigate} />

      <main>
        <Hero ready={preloaderDone} onNavigate={handleNavigate} />
        <Marquee />
        <HowItWorks />
        <DefectGrid onNavigateDetect={() => handleNavigate('detect')} />
        <Detector />

        <Suspense
          fallback={
            <div className="py-24 text-center font-mono text-xs text-[#8B95A5]">
              Loading optical telemetry modules...
            </div>
          }
        >
          <TechSection />
          <Stats />
          <CTA onNavigateDetect={() => handleNavigate('detect')} />
          <Footer onBackToTop={handleBackToTop} />
        </Suspense>
      </main>
    </div>
  );
}
