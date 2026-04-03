'use client';

import { useCallback, useRef } from 'react';
import { useEditorStore } from '@/stores/editor-store';

interface TimelinePlayheadProps {
  pixelsPerFrame: number;
  totalFrames: number;
  containerHeight: number;
}

export function TimelinePlayhead({
  pixelsPerFrame,
  totalFrames,
  containerHeight,
}: TimelinePlayheadProps) {
  const currentFrame = useEditorStore((s) => s.currentFrame);
  const setCurrentFrame = useEditorStore((s) => s.setCurrentFrame);
  const dragging = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const left = currentFrame * pixelsPerFrame;

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      dragging.current = true;
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    [],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging.current) return;
      const parent = (e.target as HTMLElement).parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const frame = Math.round(x / pixelsPerFrame);
      setCurrentFrame(Math.max(0, Math.min(frame, totalFrames)));
    },
    [pixelsPerFrame, totalFrames, setCurrentFrame],
  );

  const handlePointerUp = useCallback(() => {
    dragging.current = false;
  }, []);

  return (
    <div
      className="pointer-events-none absolute top-0 z-30"
      style={{ left, height: containerHeight }}
    >
      {/* Drag handle */}
      <div
        className="pointer-events-auto absolute -left-[5px] -top-1 z-40 h-4 w-[10px] cursor-ew-resize rounded-sm"
        style={{ backgroundColor: 'var(--timeline-playhead, #ef4444)' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      />
      {/* Vertical line */}
      <div
        className="w-px"
        style={{
          height: containerHeight,
          backgroundColor: 'var(--timeline-playhead, #ef4444)',
        }}
      />
    </div>
  );
}
