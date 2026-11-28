import React, { useRef, useState } from 'react';
import { Upload, Sparkles } from 'lucide-react';
import { SAMPLE_FABRICS, type SampleFabric } from '../../types/defect';

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  onSampleSelected: (sample: SampleFabric) => void;
  errorMessage?: string | null;
}

export function UploadZone({
  onFileSelected,
  onSampleSelected,
  errorMessage,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    onFileSelected(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-8">
      {/* Drag-and-drop upload surface */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload fabric image for defect detection. Drop a JPG, PNG, or WebP file or press Enter to browse."
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        data-cursor="true"
        data-cursor-label="BROWSE"
        className={`relative rounded-2xl p-10 sm:p-14 text-center transition-all duration-300 cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-[#22E4FF] ${
          isDragging
            ? 'bg-[#22E4FF]/[0.08] scale-[1.005]'
            : 'bg-[#090D14]/80 hover:bg-[#0D131E]/90'
        }`}
      >
        {/* Animated dashed SVG perimeter */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full"
          preserveAspectRatio="none"
        >
          <rect
            x="1.5"
            y="1.5"
            width="calc(100% - 3px)"
            height="calc(100% - 3px)"
            rx="16"
            ry="16"
            fill="none"
            stroke={isDragging ? '#22E4FF' : 'rgba(237, 235, 230, 0.22)'}
            strokeWidth="1.5"
            strokeDasharray="10 8"
            className="animate-dash-march transition-colors duration-200"
          />
        </svg>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        {/* Woven optical thread icon */}
        <div className="mx-auto mb-6 w-16 h-16 rounded-2xl bg-[#22E4FF]/10 border border-[#22E4FF]/30 flex items-center justify-center shadow-[0_0_32px_-8px_rgba(34,228,255,0.5)]">
          <div className="relative flex items-center justify-center">
            <Upload className="w-6 h-6 text-[#22E4FF]" />
            <span
              aria-hidden="true"
              className="absolute -inset-3 rounded-xl border border-[#22E4FF]/25 animate-ping [animation-duration:2.8s]"
            />
          </div>
        </div>

        <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#EDEBE6] tracking-tight">
          Drop fabric image here or click to browse
        </h3>
        <p className="mt-2.5 text-sm text-[#8B95A5]">
          Supports macro JPG, PNG, and WebP textile captures up to 10 MB
        </p>

        {errorMessage && (
          <p
            role="alert"
            className="mt-4 inline-block px-3.5 py-2 rounded-xl bg-[#FF4D5E]/12 border border-[#FF4D5E]/40 text-xs font-mono text-[#FF4D5E]"
          >
            {errorMessage}
          </p>
        )}
      </div>

      {/* Instant sample swatches */}
      <div>
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#8B95A5]">
            <Sparkles className="w-3.5 h-3.5 text-[#22E4FF]" />
            <span>Or inspect a calibrated sample swatch</span>
          </div>
          <span className="hidden sm:inline font-mono text-xs text-[#8B95A5]">
            Click any specimen to load immediately
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {SAMPLE_FABRICS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSampleSelected(sample)}
              data-cursor="true"
              data-cursor-label="LOAD"
              className="group text-left rounded-2xl bg-[#0B0F17] border border-white/[0.08] hover:border-[#22E4FF]/55 p-3 transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#22E4FF]"
            >
              <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#07090D] mb-3">
                <img
                  src={sample.imageUrl}
                  alt={`${sample.name} sample showing ${sample.expectedSummary}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07090D]/75 via-transparent to-transparent" />
                <span className="absolute bottom-2 right-2 font-mono text-[10px] tracking-wider uppercase px-2 py-0.5 rounded bg-[#07090D]/80 text-[#22E4FF] border border-[#22E4FF]/35">
                  Load Sample
                </span>
              </div>

              <p className="font-display text-sm font-semibold text-[#EDEBE6] group-hover:text-[#22E4FF] transition-colors">
                {sample.name}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#8B95A5] truncate">
                {sample.weave}
              </p>
              <p className="mt-1 text-xs text-[#EDEBE6]/65 line-clamp-1">
                {sample.expectedSummary}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
