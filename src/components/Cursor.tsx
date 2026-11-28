import { useEffect, useRef, useState } from 'react';

export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const outerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);
    document.body.classList.add('custom-cursor-active');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let outerX = mouseX;
    let outerY = mouseY;
    let scale = 1;
    let targetScale = 1;
    let visible = false;
    let rafId = 0;

    const interactiveSelector =
      'a, button, input[type="range"], label[for], [role="button"], [data-cursor]';

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        if (outerRef.current) outerRef.current.style.opacity = '1';
        if (dotRef.current) dotRef.current.style.opacity = '1';
      }

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest(interactiveSelector) as HTMLElement | null;

      if (interactive) {
        const customLabel = interactive.getAttribute('data-cursor-label') ?? '';
        targetScale = customLabel ? 1.85 : 1.55;
        if (labelRef.current) {
          labelRef.current.textContent = customLabel;
          labelRef.current.style.opacity = customLabel ? '1' : '0';
        }
        if (outerRef.current) {
          outerRef.current.dataset.hover = 'true';
        }
      } else {
        targetScale = 1;
        if (labelRef.current) {
          labelRef.current.textContent = '';
          labelRef.current.style.opacity = '0';
        }
        if (outerRef.current) {
          outerRef.current.dataset.hover = 'false';
        }
      }
    };

    const onMouseDown = () => {
      targetScale = 0.85;
    };

    const onMouseUp = () => {
      targetScale = outerRef.current?.dataset.hover === 'true' ? 1.55 : 1;
    };

    const onMouseLeave = () => {
      visible = false;
      if (outerRef.current) outerRef.current.style.opacity = '0';
      if (dotRef.current) dotRef.current.style.opacity = '0';
    };

    const render = () => {
      outerX += (mouseX - outerX) * 0.16;
      outerY += (mouseY - outerY) * 0.16;
      scale += (targetScale - scale) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${outerX}px, ${outerY}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      {/* Outer optical scanner reticle */}
      <div
        ref={outerRef}
        aria-hidden="true"
        data-hover="false"
        className="fixed top-0 left-0 z-[95] pointer-events-none opacity-0 transition-opacity duration-200 will-change-transform group"
      >
        <div className="relative w-8 h-8 flex items-center justify-center">
          {/* Corner viewfinder brackets */}
          <span className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#22E4FF]/80 transition-colors" />
          <span className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#22E4FF]/80 transition-colors" />
          <span className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#22E4FF]/80 transition-colors" />
          <span className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#22E4FF]/80 transition-colors" />
          {/* Fine crosshair ticks */}
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-[1px] h-1.5 bg-[#22E4FF]/55" />
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-[1px] h-1.5 bg-[#22E4FF]/55" />
          <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 h-[1px] w-1.5 bg-[#22E4FF]/55" />
          <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 h-[1px] w-1.5 bg-[#22E4FF]/55" />
          <span
            ref={labelRef}
            className="font-mono text-[7px] uppercase tracking-widest text-[#22E4FF] opacity-0 transition-opacity duration-150"
          />
        </div>
      </div>

      {/* Crisp central aiming dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[96] pointer-events-none opacity-0 w-1.5 h-1.5 rounded-full bg-[#22E4FF] shadow-[0_0_8px_rgba(34,228,255,0.9)] will-change-transform"
      />
    </>
  );
}
