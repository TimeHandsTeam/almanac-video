'use client';

import { useDraggable } from '@dnd-kit/core';
import { useCallback, useRef } from 'react';

export interface ClipData {
  id: string;
  label: string;
  startFrame: number;
  durationFrames: number;
  sceneId?: string; // parent scene id for elements
}

interface TimelineClipProps {
  clip: ClipData;
  color: string;
  pixelsPerFrame: number;
  selected: boolean;
  onSelect: (id: string) => void;
  onResize?: (id: string, edge: 'left' | 'right', deltaFrames: number) => void;
}

export function TimelineClip({
  clip,
  color,
  pixelsPerFrame,
  selected,
  onSelect,
  onResize,
}: TimelineClipProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `clip-${clip.id}`,
    data: { clip },
  });

  const resizing = useRef<{ edge: 'left' | 'right'; startX: number } | null>(null);

  const left = clip.startFrame * pixelsPerFrame;
  const width = Math.max(clip.durationFrames * pixelsPerFrame, 4);

  const style: React.CSSProperties = {
    position: 'absolute',
    left,
    width,
    top: 2,
    bottom: 2,
    backgroundColor: color,
    opacity: isDragging ? 0.6 : 1,
    transform: transform ? `translateX(${transform.x}px)` : undefined,
    borderRadius: 4,
    border: selected ? '2px solid #fff' : '1px solid rgba(255,255,255,0.15)',
    cursor: 'grab',
    overflow: 'hidden',
    zIndex: isDragging ? 20 : 1,
  };

  const handleResizeStart = useCallback(
    (edge: 'left' | 'right') => (e: React.PointerEvent) => {
      e.stopPropagation();
      resizing.current = { edge, startX: e.clientX };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    [],
  );

  const handleResizeMove = useCallback(
    (e: React.PointerEvent) => {
      if (!resizing.current || !onResize) return;
      const dx = e.clientX - resizing.current.startX;
      const deltaFrames = Math.round(dx / pixelsPerFrame);
      if (deltaFrames !== 0) {
        onResize(clip.id, resizing.current.edge, deltaFrames);
        resizing.current.startX = e.clientX;
      }
    },
    [clip.id, pixelsPerFrame, onResize],
  );

  const handleResizeEnd = useCallback(() => {
    resizing.current = null;
  }, []);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(clip.id);
      }}
    >
      {/* Left resize handle */}
      <div
        className="absolute left-0 top-0 h-full w-1.5 cursor-ew-resize hover:bg-white/20"
        onPointerDown={handleResizeStart('left')}
        onPointerMove={handleResizeMove}
        onPointerUp={handleResizeEnd}
      />
      {/* Label */}
      <div className="truncate px-2 py-0.5 text-[10px] font-medium text-white/90 select-none">
        {clip.label}
      </div>
      {/* Right resize handle */}
      <div
        className="absolute right-0 top-0 h-full w-1.5 cursor-ew-resize hover:bg-white/20"
        onPointerDown={handleResizeStart('right')}
        onPointerMove={handleResizeMove}
        onPointerUp={handleResizeEnd}
      />
    </div>
  );
}
