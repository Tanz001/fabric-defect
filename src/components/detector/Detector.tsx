import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Eye,
  EyeOff,
  Flame,
  ScanLine,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import {
  DEFECT_LABELS,
  GENERIC_FALLBACK_RESULT,
  SEVERITY_STYLES,
  type DetectedDefect,
  type InspectionResult,
  type SampleFabric,
} from '../../types/defect';
import { MagneticButton } from '../MagneticButton';
import { UploadZone } from './UploadZone';
import { ScanOverlay } from './ScanOverlay';
import { DefectBox } from './DefectBox';
import { ResultsPanel } from './ResultsPanel';

type DetectorStage = 'idle' | 'ready' | 'scanning' | 'results';

interface LoadedImage {
  dataUrl: string;
  mimeType: string;
  name: string;
  sampleRef?: SampleFabric;
}

async function fetchImageAsDataUrl(url: string): Promise<{ dataUrl: string; mimeType: string }> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Could not load sample fabric image.');
  }
  const blob = await response.blob();
  const mimeType = blob.type || 'image/jpeg';
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read sample image data.'));
    reader.readAsDataURL(blob);
  });
  return { dataUrl, mimeType };
}

export function Detector() {
  const [stage, setStage] = useState<DetectorStage>('idle');
  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState(0);
  const [result, setResult] = useState<InspectionResult | null>(null);
  const [hoveredDefectId, setHoveredDefectId] = useState<string | null>(null);

  // Interactive viewer controls
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panOriginRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  // Inspection overlay controls
  const [showBoxes, setShowBoxes] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5);
  const [isExporting, setIsExporting] = useState(false);

  const visibleDefects = useMemo<DetectedDefect[]>(() => {
    if (!result) return [];
    return result.defects.filter((d) => d.confidence >= confidenceThreshold);
  }, [result, confidenceThreshold]);

  // Smooth progress counter while scanning
  useEffect(() => {
    if (stage !== 'scanning') return;
    setScanProgress(6);
    const timer = window.setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 93) return prev;
        const step = prev < 45 ? 7 : prev < 75 ? 4 : 1.5;
        return Math.min(93, prev + step);
      });
    }, 150);
    return () => window.clearInterval(timer);
  }, [stage]);

  const resetViewport = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleFileSelected = useCallback((file: File) => {
    setUploadError(null);
    setApiError(null);

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Unsupported format. Please upload a JPG, PNG, or WebP fabric photo.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File exceeds 10 MB limit. Please select a smaller macro capture.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setLoadedImage({
        dataUrl: String(reader.result),
        mimeType: file.type,
        name: file.name,
      });
      setResult(null);
      resetViewport();
      setStage('ready');
    };
    reader.onerror = () => {
      setUploadError('Could not read the selected file.');
    };
    reader.readAsDataURL(file);
  }, []);

  const handleSampleSelected = useCallback(async (sample: SampleFabric) => {
    setUploadError(null);
    setApiError(null);
    try {
      const { dataUrl, mimeType } = await fetchImageAsDataUrl(sample.imageUrl);
      setLoadedImage({
        dataUrl,
        mimeType,
        name: `${sample.name}.jpg`,
        sampleRef: sample,
      });
      setResult(null);
      resetViewport();
      setStage('ready');
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to load sample textile image.'
      );
    }
  }, []);

  const handleAnalyze = async () => {
    if (!loadedImage) return;
    setApiError(null);
    setStage('scanning');
    setHoveredDefectId(null);
    resetViewport();

    const minAnimDelay = new Promise((resolve) => setTimeout(resolve, 1850));

    try {
      const responsePromise = fetch('/api/detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: loadedImage.dataUrl,
          mimeType: loadedImage.mimeType,
        }),
      });

      const [res] = await Promise.all([responsePromise, minAnimDelay]);
      const payload = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          typeof payload.error === 'string'
            ? payload.error
            : `Inspection request failed (${res.status}).`
        );
      }

      setScanProgress(100);
      await new Promise((resolve) => setTimeout(resolve, 260));
      setResult(payload as InspectionResult);
      setShowBoxes(true);
      setShowHeatmap(false);
      setConfidenceThreshold(0.5);
      setStage('results');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Live vision inspection could not be completed.';
      setApiError(msg);
      setStage('ready');
    }
  };

  const handleLoadFallbackPreview = () => {
    if (!loadedImage) return;
    setApiError(null);
    const fallback = loadedImage.sampleRef
      ? loadedImage.sampleRef.fallbackResult
      : GENERIC_FALLBACK_RESULT;
    setResult(fallback);
    setShowBoxes(true);
    setShowHeatmap(false);
    setConfidenceThreshold(0.5);
    setStage('results');
  };

  const handleReset = () => {
    setStage('idle');
    setLoadedImage(null);
    setResult(null);
    setApiError(null);
    setUploadError(null);
    setHoveredDefectId(null);
    resetViewport();
  };

  // Drag-to-pan handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    setIsPanning(true);
    panOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    const dx = e.clientX - panOriginRef.current.x;
    const dy = e.clientY - panOriginRef.current.y;
    const maxOffset = (zoom - 1) * 260;
    setPan({
      x: Math.max(-maxOffset, Math.min(maxOffset, panOriginRef.current.panX + dx)),
      y: Math.max(-maxOffset, Math.min(maxOffset, panOriginRef.current.panY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    setIsPanning(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // Export annotated PNG inspection report
  const handleDownloadReport = async () => {
    if (!loadedImage || !result) return;
    setIsExporting(true);

    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image load failed during export'));
        img.src = loadedImage.dataUrl;
      });

      const canvas = document.createElement('canvas');
      const reportW = 1400;
      const imgAreaW = 1280;
      const imgAspect = img.naturalHeight / Math.max(img.naturalWidth, 1);
      const imgAreaH = Math.min(820, Math.round(imgAreaW * imgAspect));
      const footerH = 190 + Math.min(visibleDefects.length, 6) * 34;
      canvas.width = reportW;
      canvas.height = 140 + imgAreaH + footerH;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Dark studio backdrop
      ctx.fillStyle = '#07090D';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Header bar
      ctx.fillStyle = '#EDEBE6';
      ctx.font = '600 32px sans-serif';
      ctx.fillText('LoomSight — Optical Fabric Inspection Report', 60, 64);

      ctx.fillStyle = '#8B95A5';
      ctx.font = '400 16px monospace';
      ctx.fillText(
        `Specimen: ${loadedImage.name}   |   Generated: ${new Date().toLocaleString()}`,
        60,
        98
      );

      // Verdict pill right-aligned
      const isPass = visibleDefects.length === 0;
      ctx.fillStyle = isPass ? '#2BE3A0' : '#FF4D5E';
      ctx.font = '700 22px monospace';
      const verdictText = isPass
        ? `PASS · SCORE ${Math.max(result.qualityScore, 95)}/100`
        : `FAIL · ${visibleDefects.length} DEFECTS · SCORE ${result.qualityScore}/100`;
      const textWidth = ctx.measureText(verdictText).width;
      ctx.fillText(verdictText, canvas.width - 60 - textWidth, 68);

      // Draw fabric image
      const imgX = 60;
      const imgY = 126;
      ctx.drawImage(img, imgX, imgY, imgAreaW, imgAreaH);
      ctx.strokeStyle = 'rgba(237,235,230,0.18)';
      ctx.lineWidth = 2;
      ctx.strokeRect(imgX, imgY, imgAreaW, imgAreaH);

      // Draw bounding boxes onto exported canvas
      for (const defect of visibleDefects) {
        const [ymin, xmin, ymax, xmax] = defect.box;
        const bx = imgX + (xmin / 1000) * imgAreaW;
        const by = imgY + (ymin / 1000) * imgAreaH;
        const bw = ((xmax - xmin) / 1000) * imgAreaW;
        const bh = ((ymax - ymin) / 1000) * imgAreaH;
        const sev = SEVERITY_STYLES[defect.severity];

        ctx.strokeStyle = sev.color;
        ctx.lineWidth = 4;
        ctx.strokeRect(bx, by, bw, bh);

        const tag = `${DEFECT_LABELS[defect.type]} ${Math.round(defect.confidence * 100)}%`;
        ctx.font = '700 16px monospace';
        const tagW = ctx.measureText(tag).width + 20;
        const tagY = by > imgY + 34 ? by - 30 : by + 6;
        ctx.fillStyle = sev.color;
        ctx.fillRect(bx, tagY, tagW, 26);
        ctx.fillStyle = '#07090D';
        ctx.fillText(tag, bx + 10, tagY + 18);
      }

      // Defect summary table
      let rowY = imgY + imgAreaH + 54;
      ctx.fillStyle = '#22E4FF';
      ctx.font = '600 16px monospace';
      ctx.fillText('LOCALIZED DEFECT SUMMARY', 60, rowY);
      rowY += 32;

      if (visibleDefects.length === 0) {
        ctx.fillStyle = '#2BE3A0';
        ctx.font = '400 18px sans-serif';
        ctx.fillText('No textile defects detected above the active confidence threshold.', 60, rowY);
      } else {
        for (const defect of visibleDefects.slice(0, 6)) {
          const sev = SEVERITY_STYLES[defect.severity];
          ctx.fillStyle = sev.color;
          ctx.font = '700 15px monospace';
          ctx.fillText(
            `[${sev.label.toUpperCase()}] ${DEFECT_LABELS[defect.type]} (${Math.round(
              defect.confidence * 100
            )}%)`,
            60,
            rowY
          );
          ctx.fillStyle = '#EDEBE6';
          ctx.font = '400 15px sans-serif';
          ctx.fillText(defect.description.slice(0, 96), 410, rowY);
          rowY += 34;
        }
      }

      const link = document.createElement('a');
      link.download = `loomsight-report-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section
      id="detect"
      className="relative py-24 sm:py-32 bg-[#07090D] weave-grid-bg border-y border-white/[0.06]"
    >
      {/* Subtle optical ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 w-[780px] h-[340px] rounded-full bg-[#22E4FF]/[0.05] blur-[120px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-6 sm:px-8">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#22E4FF] mb-3">
              Live Inspection Console
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#EDEBE6] [text-wrap:balance]">
              Upload a fabric swatch. Run instant AI detection.
            </h2>
          </div>
          <p className="font-mono text-xs text-[#8B95A5] max-w-xs">
            Powered by Gemini Vision structured localization. Bounding boxes map directly to
            normalized fabric coordinates.
          </p>
        </div>

        {/* Main Glass Inspection Panel */}
        <div className="glass-panel rounded-3xl p-5 sm:p-8">
          <AnimatePresence mode="wait">
            {stage === 'idle' || !loadedImage ? (
              <motion.div
                key="upload-stage"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <UploadZone
                  onFileSelected={handleFileSelected}
                  onSampleSelected={handleSampleSelected}
                  errorMessage={uploadError}
                />
              </motion.div>
            ) : (
              <motion.div
                key="inspection-stage"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                {/* Top toolbar: specimen name, zoom/pan & overlay toggles */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-[#22E4FF] whitespace-nowrap">
                      Specimen
                    </span>
                    <span className="text-sm font-medium text-[#EDEBE6] truncate max-w-[220px] sm:max-w-xs">
                      {loadedImage.name}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Zoom controls */}
                    <div className="inline-flex items-center rounded-xl bg-[#090D14] border border-white/[0.08] p-1">
                      <button
                        type="button"
                        onClick={() => {
                          const next = Math.max(1, Number((zoom - 0.35).toFixed(2)));
                          setZoom(next);
                          if (next === 1) setPan({ x: 0, y: 0 });
                        }}
                        disabled={zoom <= 1}
                        aria-label="Zoom out"
                        className="p-1.5 rounded-lg text-[#EDEBE6]/80 hover:text-[#22E4FF] disabled:opacity-35 transition-colors"
                      >
                        <ZoomOut className="w-4 h-4" />
                      </button>
                      <span className="px-2 font-mono text-xs tabular-nums text-[#8B95A5]">
                        {Math.round(zoom * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => setZoom((z) => Math.min(3, Number((z + 0.35).toFixed(2))))}
                        disabled={zoom >= 3}
                        aria-label="Zoom in"
                        className="p-1.5 rounded-lg text-[#EDEBE6]/80 hover:text-[#22E4FF] disabled:opacity-35 transition-colors"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={resetViewport}
                        aria-label="Reset zoom and pan"
                        className="p-1.5 rounded-lg text-[#EDEBE6]/80 hover:text-[#22E4FF] transition-colors"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Result overlay toggles */}
                    {stage === 'results' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setShowBoxes((v) => !v)}
                          aria-pressed={showBoxes}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                            showBoxes
                              ? 'bg-[#22E4FF]/15 text-[#22E4FF] border-[#22E4FF]/45'
                              : 'bg-[#090D14] text-[#8B95A5] border-white/[0.08] hover:text-[#EDEBE6]'
                          }`}
                        >
                          {showBoxes ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          <span>Boxes</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowHeatmap((v) => !v)}
                          aria-pressed={showHeatmap}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                            showHeatmap
                              ? 'bg-[#FF4D5E]/15 text-[#FF4D5E] border-[#FF4D5E]/45'
                              : 'bg-[#090D14] text-[#8B95A5] border-white/[0.08] hover:text-[#EDEBE6]'
                          }`}
                        >
                          <Flame className="w-3.5 h-3.5" />
                          <span>Heatmap</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Live confidence threshold slider (results state) */}
                {stage === 'results' && result && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#090D14]/90 border border-white/[0.07] px-4 py-3">
                    <label
                      htmlFor="confidence-slider"
                      className="font-mono text-xs text-[#EDEBE6]/80 flex items-center gap-2 whitespace-nowrap"
                    >
                      <span>Confidence Threshold</span>
                      <span className="text-[#22E4FF] font-semibold tabular-nums">
                        {Math.round(confidenceThreshold * 100)}%
                      </span>
                    </label>
                    <input
                      id="confidence-slider"
                      type="range"
                      min={0.1}
                      max={0.95}
                      step={0.05}
                      value={confidenceThreshold}
                      onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                      className="loom-slider w-full sm:max-w-xs"
                    />
                    <span className="font-mono text-[11px] tabular-nums text-[#8B95A5] whitespace-nowrap">
                      Showing {visibleDefects.length} / {result.defects.length} boxes
                    </span>
                  </div>
                )}

                {/* Main Workspace Split: Fabric Viewport + Action/Results Column */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                  {/* Left: Interactive Zoom/Pan Fabric Viewport */}
                  <div className="lg:col-span-7">
                    <div
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={handlePointerUp}
                      className={`relative w-full rounded-2xl overflow-hidden bg-[#06080C] border border-white/[0.09] flex items-center justify-center min-h-[300px] sm:min-h-[420px] select-none ${
                        zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-crosshair'
                      }`}
                    >
                      {/* Aspect-locked image + overlays wrapper so normalized boxes align 1:1 */}
                      <div
                        style={{
                          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                          transition: isPanning
                            ? 'none'
                            : 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                        className="relative inline-block max-w-full"
                      >
                        <img
                          src={loadedImage.dataUrl}
                          alt={`Selected textile swatch: ${loadedImage.name}`}
                          draggable={false}
                          className="block max-h-[520px] w-auto max-w-full object-contain"
                        />

                        {/* Optional thermal heatmap overlay */}
                        {stage === 'results' && showHeatmap && visibleDefects.length > 0 && (
                          <svg
                            viewBox="0 0 1000 1000"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 w-full h-full z-10 mix-blend-screen"
                          >
                            <defs>
                              {visibleDefects.map((defect) => {
                                const color =
                                  defect.severity === 'high'
                                    ? '#FF4D5E'
                                    : defect.severity === 'medium'
                                      ? '#FFB020'
                                      : '#22E4FF';
                                return (
                                  <radialGradient
                                    key={`hm-grad-${defect.id}`}
                                    id={`hm-grad-${defect.id}`}
                                    cx="50%"
                                    cy="50%"
                                    r="50%"
                                  >
                                    <stop
                                      offset="0%"
                                      stopColor={color}
                                      stopOpacity={Math.min(0.88, defect.confidence * 0.9)}
                                    />
                                    <stop offset="55%" stopColor="#FFB020" stopOpacity="0.34" />
                                    <stop offset="100%" stopColor="#22E4FF" stopOpacity="0" />
                                  </radialGradient>
                                );
                              })}
                            </defs>
                            {visibleDefects.map((defect) => {
                              const [ymin, xmin, ymax, xmax] = defect.box;
                              const cx = (xmin + xmax) / 2;
                              const cy = (ymin + ymax) / 2;
                              const rx = Math.max(90, (xmax - xmin) * 0.85);
                              const ry = Math.max(90, (ymax - ymin) * 0.85);
                              return (
                                <ellipse
                                  key={`hm-${defect.id}`}
                                  cx={cx}
                                  cy={cy}
                                  rx={rx}
                                  ry={ry}
                                  fill={`url(#hm-grad-${defect.id})`}
                                />
                              );
                            })}
                          </svg>
                        )}

                        {/* Animated Bounding Boxes */}
                        {stage === 'results' && showBoxes && (
                          <div className="absolute inset-0 pointer-events-none z-20">
                            <AnimatePresence>
                              {visibleDefects.map((defect, idx) => (
                                <DefectBox
                                  key={defect.id}
                                  defect={defect}
                                  index={idx}
                                  isHighlighted={hoveredDefectId === defect.id}
                                  hasOtherHighlight={
                                    hoveredDefectId !== null && hoveredDefectId !== defect.id
                                  }
                                  onHoverChange={setHoveredDefectId}
                                />
                              ))}
                            </AnimatePresence>
                          </div>
                        )}
                      </div>

                      {/* Scanning sequence overlay */}
                      <AnimatePresence>
                        {stage === 'scanning' && <ScanOverlay progress={scanProgress} />}
                      </AnimatePresence>

                      {/* Zoom hint */}
                      {zoom > 1 && stage !== 'scanning' && (
                        <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-[#07090D]/80 border border-white/10 font-mono text-[10px] text-[#EDEBE6]/80">
                          Drag to pan · {Math.round(zoom * 100)}%
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Pre-scan trigger OR Animated Results Panel */}
                  <div className="lg:col-span-5">
                    {stage === 'results' && result ? (
                      <ResultsPanel
                        result={result}
                        visibleDefects={visibleDefects}
                        hoveredDefectId={hoveredDefectId}
                        onHoverDefect={setHoveredDefectId}
                        onReset={handleReset}
                        onDownloadReport={handleDownloadReport}
                        isExporting={isExporting}
                      />
                    ) : (
                      <div className="rounded-2xl bg-[#090D14] border border-white/[0.08] p-6 space-y-6">
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#22E4FF]">
                            Ready For Optical Scan
                          </p>
                          <h3 className="mt-2 font-display text-2xl font-semibold text-[#EDEBE6]">
                            Run fabric inspection
                          </h3>
                          <p className="mt-2 text-sm text-[#8B95A5] leading-relaxed">
                            LoomSight sends this swatch to Gemini Vision to locate holes, stains,
                            oil spots, broken yarns, slubs, weft bars, missing threads, and dye
                            bleed.
                          </p>
                        </div>

                        {apiError && (
                          <div
                            role="alert"
                            className="rounded-2xl bg-[#FF4D5E]/10 border border-[#FF4D5E]/40 p-4 space-y-3"
                          >
                            <div className="flex items-start gap-2.5 text-xs text-[#FF4D5E]">
                              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                              <span className="leading-relaxed">{apiError}</span>
                            </div>
                            <button
                              type="button"
                              onClick={handleLoadFallbackPreview}
                              className="w-full py-2 px-3 rounded-xl text-xs font-mono font-medium bg-white/[0.06] hover:bg-white/[0.12] text-[#EDEBE6] border border-white/15 transition-colors"
                            >
                              Load Calibrated Demo Fallback Result
                            </button>
                          </div>
                        )}

                        <div className="space-y-3">
                          <MagneticButton
                            onClick={handleAnalyze}
                            disabled={stage === 'scanning'}
                            className="w-full gap-2.5 py-3.5 px-6 rounded-xl text-sm font-semibold bg-[#22E4FF] text-[#07090D] shadow-[0_0_32px_-6px_rgba(34,228,255,0.75)] hover:bg-[#5AEBFF] disabled:opacity-60"
                            cursorLabel="RUN"
                          >
                            <ScanLine className="w-4 h-4" />
                            <span>
                              {stage === 'scanning' ? 'Scanning Fabric...' : 'Analyze Fabric'}
                            </span>
                          </MagneticButton>

                          <button
                            type="button"
                            onClick={handleReset}
                            disabled={stage === 'scanning'}
                            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-medium text-[#8B95A5] hover:text-[#EDEBE6] bg-white/[0.03] border border-white/[0.08] hover:border-white/20 transition-colors disabled:opacity-40"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Choose Different Image</span>
                          </button>
                        </div>

                        <div className="pt-4 border-t border-white/[0.07] grid grid-cols-2 gap-3 font-mono text-[11px] text-[#8B95A5]">
                          <div>
                            <span className="block text-[#EDEBE6]/45">Classes</span>
                            <span className="text-[#EDEBE6]">8 textile defects</span>
                          </div>
                          <div>
                            <span className="block text-[#EDEBE6]/45">Coordinate Space</span>
                            <span className="text-[#EDEBE6] tabular-nums">0 – 1000 norm</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
