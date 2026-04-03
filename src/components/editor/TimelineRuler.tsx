'use client';

import { useCallback } from 'react';
import { useEditorStore } from '@/stores/editor-store';
import { getTotalFrames } from '@/stores/editor-store';

const FPS = 30;

function formatTime(frame: number): string {
  const totalSeconds = Math.floor(frame / FPS);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

interface TimelineRulerProps {
  pixelsPerFrame: number;
  totalFrames: number;
}

export function TimelineRuler({ pixelsPerFrame, totalFrames }: TimelineRulerProps) {
  const setCurrentFrame = useEditorStore((s) => s.setCurrentFrame);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const frame = Math.round(x / pixelsPerFrame);
      setCurrentFrame(Math.max(0, Math.min(frame, totalFrames)));
    },
    [pixelsPerFrame, totalFrames, setCurrentFrame],
  );

  const totalWidth = totalFrames * pixelsPerFrame;
  const framesPerSecond = FPS;

  // Generate tick marks every second
  const ticks: { frame: number; label: string }[] = [];
  for (let f = 0; f <= totalFrames; f += framesPerSecond) {
    ticks.push({ frame: f, label: formatTime(f) });
  }

  return (
    <div
      className="relative h-6 cursor-pointer select-none border-b border-[#2A2A2A]"
      style={{ width: totalWidth, minWidth: '100%' }}
      onClick={handleClick}
    >
      {ticks.map((tick) => (
        <div
          key={tick.frame}
          className="absolute top-0 flex h-full flex-col items-start"
          style={{ left: tick.frame * pixelsPerFrame }}
        >
          <div className="h-3 w-px bg-[#555]" />
          <span className="pl-1 text-[9px] text-neutral-500">{tick.label}</span>
        </div>
      ))}
    </div>
  );
}
