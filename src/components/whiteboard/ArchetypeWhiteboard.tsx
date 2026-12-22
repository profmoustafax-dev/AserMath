import React, { useEffect, useState } from 'react';
import { Maximize2, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { WHITEBOARD_ENTRIES, type WhiteboardTargetId } from './whiteboardDiagrams';

interface ArchetypeWhiteboardProps {
  targetId: WhiteboardTargetId;
  compact?: boolean;
}

const WhiteboardSvg: React.FC<{ targetId: WhiteboardTargetId; className?: string }> = ({
  targetId,
  className = 'w-full h-auto block',
}) => {
  const entry = WHITEBOARD_ENTRIES[targetId];
  const height = entry.height ?? 248;

  return (
    <svg
      viewBox={`0 0 358 ${height}`}
      className={className}
      role="img"
      aria-label={`${entry.titleEn} visual whiteboard`}
    >
      <defs>
        <pattern id="wb-grid" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.85" fill="#1E293B" />
        </pattern>
        <marker id="wb-arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#38BDF8" />
        </marker>
        <marker id="wb-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#EF4444" />
        </marker>
        <marker id="wb-arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#10B981" />
        </marker>
        <marker id="wb-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#F59E0B" />
        </marker>
      </defs>

      {/* Dark chalkboard-slate background */}
      <rect x={0} y={0} width={358} height={height} rx={10} fill="#0B1220" />
      <rect x={0} y={0} width={358} height={height} rx={10} fill="url(#wb-grid)" />
      {entry.render()}
    </svg>
  );
};

/**
 * Color-Coded Annotated English Visual Whiteboard
 * - Fits 358px cleanly on 390×844 portrait screens with >= 13px legible labels
 * - Non-overlapping top-right Zoom button opens a full-screen pinch-zoomable lightbox
 */
export const ArchetypeWhiteboard: React.FC<ArchetypeWhiteboardProps> = ({
  targetId,
  compact = false,
}) => {
  const entry = WHITEBOARD_ENTRIES[targetId];
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  return (
    <>
      <div className="rounded-xl bg-[#0F172A] border border-slate-700/90 overflow-hidden shadow-lg">
        {/* Non-overlapping Top Bar with Zoom Button */}
        <div className="px-3 py-2 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-100 truncate">{entry.titleEn}</div>
            {!compact && (
              <div className="text-[11px] text-slate-400 truncate">{entry.subtitleEn}</div>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setZoomScale(1);
              setLightboxOpen(true);
            }}
            className="min-h-[36px] px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sky-300 text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
            aria-label="Zoom whiteboard full screen"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Zoom</span>
          </button>
        </div>

        {/* SVG Canvas */}
        <div className="p-2 bg-[#0B1220]">
          <WhiteboardSvg targetId={targetId} />
        </div>

        {/* Semantic Color Key */}
        <div className="px-3 py-1.5 bg-slate-900/80 border-t border-slate-800 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium text-slate-300">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
            Forbidden / Trap
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-400 inline-block" />
            Given / Move
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            Secured Step
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
            Watch Alert
          </span>
        </div>
      </div>

      {/* Full-Screen Pinch-Zoomable Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950/95 backdrop-blur-sm flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={`${entry.titleEn} full screen whiteboard`}
        >
          {/* Lightbox Controls */}
          <div className="px-3 py-2.5 bg-slate-900 border-b border-slate-700 flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-100 truncate">{entry.titleEn}</div>
              <div className="text-[11px] text-slate-400 truncate">
                Pinch to zoom or use + / − buttons
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.max(1, Number((s - 0.25).toFixed(2))))}
                className="min-h-[40px] min-w-[40px] rounded-lg bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center"
                aria-label="Zoom out"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomScale(1)}
                className="min-h-[40px] px-2.5 rounded-lg bg-slate-800 border border-slate-700 text-sky-300 font-mono-num text-xs font-semibold flex items-center gap-1"
                aria-label="Reset zoom"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {Math.round(zoomScale * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.min(2.5, Number((s + 0.25).toFixed(2))))}
                className="min-h-[40px] min-w-[40px] rounded-lg bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center"
                aria-label="Zoom in"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="min-h-[40px] min-w-[40px] rounded-lg bg-sky-500 text-slate-950 flex items-center justify-center font-bold"
                aria-label="Close zoom lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Pinch-Zoom Scroll Canvas */}
          <div
            className="flex-1 overflow-auto p-3 flex items-center justify-center"
            style={{ touchAction: 'pinch-zoom pan-x pan-y' }}
          >
            <div
              className="origin-center transition-transform duration-150 w-full max-w-2xl"
              style={{ transform: `scale(${zoomScale})` }}
            >
              <WhiteboardSvg targetId={targetId} className="w-full h-auto block rounded-xl border border-slate-700" />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
