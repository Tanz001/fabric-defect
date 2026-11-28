import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertTriangle, Download, RotateCcw } from 'lucide-react';
import {
  DEFECT_LABELS,
  SEVERITY_STYLES,
  type DetectedDefect,
  type DefectType,
  type InspectionResult,
} from '../../types/defect';
import { MagneticButton } from '../MagneticButton';

interface ResultsPanelProps {
  result: InspectionResult;
  visibleDefects: DetectedDefect[];
  hoveredDefectId: string | null;
  onHoverDefect: (id: string | null) => void;
  onReset: () => void;
  onDownloadReport: () => void;
  isExporting: boolean;
}

function useCountUp(target: number, durationMs = 850) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return value;
}

const CHART_COLORS: Record<DefectType, string> = {
  hole: '#FF4D5E',
  broken_yarn: '#FF7080',
  missing_thread: '#F97316',
  oil_spot: '#FFB020',
  stain: '#EAB308',
  color_bleed: '#A855F7',
  slub: '#22E4FF',
  weft_bar: '#2BE3A0',
};

export function ResultsPanel({
  result,
  visibleDefects,
  hoveredDefectId,
  onHoverDefect,
  onReset,
  onDownloadReport,
  isExporting,
}: ResultsPanelProps) {
  const isPass = visibleDefects.length === 0;
  const effectiveScore = isPass
    ? Math.max(result.qualityScore, 95)
    : result.qualityScore;
  const animatedScore = useCountUp(effectiveScore, 900);
  const animatedDefectCount = useCountUp(visibleDefects.length, 600);

  // Radial gauge geometry
  const gaugeRadius = 42;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCircumference * (1 - effectiveScore / 100);
  const scoreColor =
    effectiveScore >= 85 ? '#2BE3A0' : effectiveScore >= 60 ? '#FFB020' : '#FF4D5E';

  // Distribution aggregation
  const distributionMap = new Map<DefectType, number>();
  for (const defect of visibleDefects) {
    distributionMap.set(defect.type, (distributionMap.get(defect.type) ?? 0) + 1);
  }
  const distribution = Array.from(distributionMap.entries()).sort((a, b) => b[1] - a[1]);

  // Donut segments
  const donutRadius = 26;
  const donutCirc = 2 * Math.PI * donutRadius;
  let runningFraction = 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col h-full justify-between gap-6"
    >
      <div className="space-y-6">
        {/* Verdict header */}
        <div
          className={`rounded-2xl p-4 border flex items-center justify-between gap-4 ${
            isPass
              ? 'bg-[#2BE3A0]/[0.08] border-[#2BE3A0]/35'
              : 'bg-[#FF4D5E]/[0.08] border-[#FF4D5E]/35'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {isPass ? (
              <CheckCircle2 className="w-6 h-6 text-[#2BE3A0] shrink-0" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-[#FF4D5E] shrink-0" />
            )}
            <div className="min-w-0">
              <p
                className={`font-display text-lg font-semibold leading-tight ${
                  isPass ? 'text-[#2BE3A0]' : 'text-[#FF4D5E]'
                }`}
              >
                {isPass
                  ? 'PASS — Clean Swatch'
                  : `FAIL — ${animatedDefectCount} ${
                      visibleDefects.length === 1 ? 'defect' : 'defects'
                    } found`}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#EDEBE6]/65 tabular-nums truncate">
                {result.inferenceMs ? `${(result.inferenceMs / 1000).toFixed(2)}s inference` : 'Completed'}
                {' · '}
                {result.source === 'fallback' ? 'Calibrated fallback preview' : 'Gemini Vision live'}
              </p>
            </div>
          </div>
        </div>

        {/* Quality Score Radial Gauge + Distribution Donut */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Quality Score Gauge */}
          <div className="rounded-2xl bg-[#090D14] border border-white/[0.07] p-4 flex items-center gap-4">
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={gaugeRadius}
                  fill="none"
                  stroke="rgba(237, 235, 230, 0.08)"
                  strokeWidth="7"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r={gaugeRadius}
                  fill="none"
                  stroke={scoreColor}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={gaugeCircumference}
                  initial={{ strokeDashoffset: gaugeCircumference }}
                  animate={{ strokeDashoffset: gaugeOffset }}
                  transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <div className="absolute text-center">
                <span className="font-mono text-2xl font-semibold tabular-nums text-[#EDEBE6]">
                  {animatedScore}
                </span>
                <span className="block font-mono text-[9px] uppercase tracking-wider text-[#8B95A5]">
                  / 100
                </span>
              </div>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#8B95A5]">
                Quality Score
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#EDEBE6]/75">
                {effectiveScore >= 85
                  ? 'Meets Grade-A shipment tolerance.'
                  : effectiveScore >= 60
                    ? 'Secondary grading recommended.'
                    : 'Reject lot prior to cutting.'}
              </p>
            </div>
          </div>

          {/* Defect Distribution Donut */}
          <div className="rounded-2xl bg-[#090D14] border border-white/[0.07] p-4 flex items-center gap-4">
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 68 68">
                <circle
                  cx="34"
                  cy="34"
                  r={donutRadius}
                  fill="none"
                  stroke="rgba(237, 235, 230, 0.08)"
                  strokeWidth="7"
                />
                {distribution.length === 0 ? (
                  <circle
                    cx="34"
                    cy="34"
                    r={donutRadius}
                    fill="none"
                    stroke="#2BE3A0"
                    strokeWidth="7"
                  />
                ) : (
                  distribution.map(([type, count]) => {
                    const frac = count / visibleDefects.length;
                    const segLength = frac * donutCirc;
                    const segOffset = -runningFraction * donutCirc;
                    runningFraction += frac;
                    return (
                      <motion.circle
                        key={type}
                        cx="34"
                        cy="34"
                        r={donutRadius}
                        fill="none"
                        stroke={CHART_COLORS[type] ?? '#22E4FF'}
                        strokeWidth="7"
                        strokeDasharray={`${segLength} ${donutCirc}`}
                        strokeDashoffset={segOffset}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                      />
                    );
                  })
                )}
              </svg>
              <span className="absolute font-mono text-xs font-semibold tabular-nums text-[#EDEBE6]">
                {visibleDefects.length}
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#8B95A5]">
                Distribution
              </p>
              {distribution.length === 0 ? (
                <p className="text-xs text-[#2BE3A0]">0 active flaws</p>
              ) : (
                distribution.slice(0, 3).map(([type, count]) => (
                  <div
                    key={type}
                    className="flex items-center justify-between gap-2 text-xs font-mono"
                  >
                    <span className="flex items-center gap-1.5 truncate text-[#EDEBE6]/80">
                      <span
                        style={{ backgroundColor: CHART_COLORS[type] }}
                        className="w-2 h-2 rounded-xs shrink-0"
                      />
                      <span className="truncate">{DEFECT_LABELS[type]}</span>
                    </span>
                    <span className="tabular-nums text-[#8B95A5]">{count}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Detected defect list */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-mono text-xs uppercase tracking-[0.18em] text-[#8B95A5]">
              Localized Findings
            </h4>
            <span className="font-mono text-xs tabular-nums text-[#8B95A5]">
              {visibleDefects.length} shown
            </span>
          </div>

          {visibleDefects.length === 0 ? (
            <div className="rounded-2xl bg-[#090D14] border border-white/[0.07] p-6 text-center">
              <p className="text-sm font-medium text-[#2BE3A0]">
                No anomalies above current confidence threshold.
              </p>
              <p className="mt-1 text-xs text-[#8B95A5]">
                Lower the confidence slider to inspect lower-probability regions, or upload another
                fabric swatch.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {visibleDefects.map((defect, idx) => {
                const sev = SEVERITY_STYLES[defect.severity];
                const isActive = hoveredDefectId === defect.id;
                const confPct = Math.round(defect.confidence * 100);
                const [ymin, xmin, ymax, xmax] = defect.box;

                return (
                  <motion.div
                    key={defect.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06, duration: 0.35 }}
                    onMouseEnter={() => onHoverDefect(defect.id)}
                    onMouseLeave={() => onHoverDefect(null)}
                    style={{
                      borderColor: isActive ? sev.border : 'rgba(237,235,230,0.08)',
                      backgroundColor: isActive ? sev.bg : 'rgba(9, 13, 20, 0.9)',
                    }}
                    className="rounded-2xl border p-3.5 transition-colors duration-200 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-display text-sm font-semibold text-[#EDEBE6] truncate">
                          {DEFECT_LABELS[defect.type] ?? defect.type}
                        </span>
                        <span aria-hidden="true" className="text-white/20">
                          ·
                        </span>
                        <span
                          style={{ color: sev.color }}
                          className="font-mono text-[11px] font-medium whitespace-nowrap shrink-0"
                        >
                          {sev.label}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#EDEBE6]">
                        {confPct}%
                      </span>
                    </div>

                    {/* Confidence bar */}
                    <div className="mt-2 h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${confPct}%` }}
                        transition={{ duration: 0.7, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
                        style={{ backgroundColor: sev.color }}
                        className="h-full rounded-full"
                      />
                    </div>

                    <p className="mt-2 text-xs text-[#EDEBE6]/72 leading-relaxed">
                      {defect.description}
                    </p>
                    <p className="mt-1.5 font-mono text-[10px] tabular-nums text-[#8B95A5]">
                      Region [{xmin}, {ymin}] → [{xmax}, {ymax}]
                    </p>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="pt-4 border-t border-white/[0.08] flex flex-wrap gap-3">
        <MagneticButton
          onClick={onDownloadReport}
          disabled={isExporting}
          className="flex-1 min-w-[165px] gap-2 px-4 py-3 rounded-xl text-xs font-semibold bg-[#22E4FF] text-[#07090D] hover:bg-[#5AEBFF] disabled:opacity-60"
          cursorLabel="SAVE"
        >
          <Download className="w-4 h-4" />
          <span>{isExporting ? 'Rendering PNG...' : 'Download Report'}</span>
        </MagneticButton>

        <MagneticButton
          onClick={onReset}
          className="gap-2 px-4 py-3 rounded-xl text-xs font-medium text-[#EDEBE6] bg-white/[0.04] border border-white/12 hover:border-white/28 hover:bg-white/[0.08]"
          cursorLabel="NEW"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Analyze Another</span>
        </MagneticButton>
      </div>
    </motion.div>
  );
}
