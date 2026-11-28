import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface StatItem {
  value: number;
  decimals: number;
  prefix?: string;
  suffix: string;
  label: string;
  context: string;
}

const STATS: StatItem[] = [
  {
    value: 98.4,
    decimals: 1,
    suffix: '%',
    label: 'Detection Accuracy',
    context: 'Benchmark F1 across 8 classes',
  },
  {
    value: 1.8,
    decimals: 1,
    prefix: '<',
    suffix: 's',
    label: 'Inference Latency',
    context: 'End-to-end box localization',
  },
  {
    value: 8,
    decimals: 0,
    suffix: '',
    label: 'Defect Classes',
    context: 'Structural, yarn & dye flaws',
  },
  {
    value: 42500,
    decimals: 0,
    suffix: '+',
    label: 'Swatches Tested',
    context: 'Cotton, denim, linen & wool',
  },
];

export function Stats() {
  const sectionRef = useRef<HTMLElement>(null);
  const [counts, setCounts] = useState<number[]>(STATS.map(() => 0));

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setCounts(STATS.map((s) => s.value));
      return;
    }

    const proxy = STATS.map(() => ({ val: 0 }));

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        proxy.forEach((p, idx) => {
          gsap.to(p, {
            val: STATS[idx].value,
            duration: 1.45,
            delay: idx * 0.08,
            ease: 'expo.out',
            onUpdate: () => {
              setCounts((prev) => {
                const next = [...prev];
                next[idx] = p.val;
                return next;
              });
            },
          });
        });
      },
    });

    return () => {
      trigger.kill();
      gsap.killTweensOf(proxy);
    };
  }, []);

  const formatStat = (val: number, stat: StatItem) => {
    const formatted =
      stat.decimals > 0
        ? val.toFixed(stat.decimals)
        : Math.round(val).toLocaleString('en-US');
    return `${stat.prefix ?? ''}${formatted}${stat.suffix}`;
  };

  return (
    <section
      ref={sectionRef}
      aria-label="System performance metrics"
      className="relative py-20 sm:py-24 bg-[#07090D] border-y border-white/[0.07]"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-0">
          {STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className={`relative lg:px-8 first:lg:pl-0 last:lg:pr-0 ${
                idx > 0
                  ? 'lg:before:content-[""] lg:before:absolute lg:before:left-0 lg:before:top-2 lg:before:bottom-2 lg:before:w-[1px] lg:before:bg-gradient-to-b lg:before:from-transparent lg:before:via-[#22E4FF]/35 lg:before:to-transparent'
                  : ''
              }`}
            >
              <p className="font-mono text-4xl sm:text-5xl font-semibold tabular-nums tracking-tight text-[#EDEBE6]">
                {formatStat(counts[idx], stat)}
              </p>
              <p className="mt-3 font-display text-base font-medium text-[#EDEBE6]">
                {stat.label}
              </p>
              <p className="mt-1 text-xs text-[#8B95A5]">{stat.context}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
