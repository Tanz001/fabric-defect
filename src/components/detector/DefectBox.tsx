import { motion } from 'motion/react';
import {
  DEFECT_LABELS,
  SEVERITY_STYLES,
  type DetectedDefect,
} from '../../types/defect';

interface DefectBoxProps {
  defect: DetectedDefect;
  index: number;
  isHighlighted: boolean;
  hasOtherHighlight: boolean;
  onHoverChange: (id: string | null) => void;
}

export function DefectBox({
  defect,
  index,
  isHighlighted,
  hasOtherHighlight,
  onHoverChange,
}: DefectBoxProps) {
  const [ymin, xmin, ymax, xmax] = defect.box;
  const top = `${ymin / 10}%`;
  const left = `${xmin / 10}%`;
  const height = `${Math.max(2, (ymax - ymin) / 10)}%`;
  const width = `${Math.max(2, (xmax - xmin) / 10)}%`;

  const sev = SEVERITY_STYLES[defect.severity];
  const label = DEFECT_LABELS[defect.type] ?? defect.type;
  const confidencePct = Math.round(defect.confidence * 100);
  const placeLabelBelow = ymin < 90;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.08 }}
      animate={{
        opacity: hasOtherHighlight ? 0.35 : 1,
        scale: isHighlighted ? 1.015 : 1,
      }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.42,
        delay: index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      onMouseEnter={() => onHoverChange(defect.id)}
      onMouseLeave={() => onHoverChange(null)}
      onFocus={() => onHoverChange(defect.id)}
      onBlur={() => onHoverChange(null)}
      tabIndex={0}
      role="button"
      aria-label={`${label}, ${confidencePct}% confidence, ${sev.label} severity`}
      style={{
        top,
        left,
        width,
        height,
        zIndex: isHighlighted ? 28 : 20,
      }}
      className="absolute pointer-events-auto cursor-pointer focus-visible:outline-none"
    >
      {/* Animated SVG stroke box */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <motion.rect
          x="0.5"
          y="0.5"
          width="99"
          height="99"
          rx="2"
          fill={isHighlighted ? sev.bg : 'transparent'}
          stroke={sev.color}
          strokeWidth={isHighlighted ? 2.6 : 1.9}
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 0.65,
            delay: index * 0.09,
            ease: [0.16, 1, 0.3, 1],
          }}
        />
      </svg>

      {/* Precision corner anchor ticks */}
      <span
        style={{ borderColor: sev.color }}
        className="pointer-events-none absolute -top-0.5 -left-0.5 w-2.5 h-2.5 border-t-2 border-l-2"
      />
      <span
        style={{ borderColor: sev.color }}
        className="pointer-events-none absolute -top-0.5 -right-0.5 w-2.5 h-2.5 border-t-2 border-r-2"
      />
      <span
        style={{ borderColor: sev.color }}
        className="pointer-events-none absolute -bottom-0.5 -left-0.5 w-2.5 h-2.5 border-b-2 border-l-2"
      />
      <span
        style={{ borderColor: sev.color }}
        className="pointer-events-none absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 border-b-2 border-r-2"
      />

      {/* Label chip */}
      <div
        style={{
          backgroundColor: sev.color,
          boxShadow: isHighlighted ? `0 0 20px ${sev.color}AA` : '0 4px 12px rgba(0,0,0,0.5)',
        }}
        className={`absolute left-0 ${
          placeLabelBelow ? 'top-full mt-1' : 'bottom-full mb-1'
        } px-2 py-0.5 rounded text-[11px] font-mono font-semibold text-[#07090D] whitespace-nowrap select-none flex items-center gap-1.5`}
      >
        <span>{label}</span>
        <span className="opacity-75 tabular-nums">{confidencePct}%</span>
      </div>
    </motion.div>
  );
}
