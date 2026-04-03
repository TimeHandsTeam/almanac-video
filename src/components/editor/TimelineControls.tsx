'use client';

import { useEditorStore } from '@/stores/editor-store';
import { getTotalFrames } from '@/stores/editor-store';

const FPS = 30;

function formatTimecode(frame: number): string {
  const totalSeconds = Math.floor(frame / FPS);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

interface TimelineControlsProps {
  pixelsPerFrame: number;
  onZoomChange: (ppf: number) => void;
}

export function TimelineControls({ pixelsPerFrame, onZoomChange }: TimelineControlsProps) {
  const isPlaying = useEditorStore((s) => s.isPlaying);
  const currentFrame = useEditorStore((s) => s.currentFrame);
  const videoData = useEditorStore((s) => s.videoData);
  const snapEnabled = useEditorStore((s) => s.snapEnabled);
  const setPlaying = useEditorStore((s) => s.setPlaying);
  const setCurrentFrame = useEditorStore((s) => s.setCurrentFrame);
  const setSnapEnabled = useEditorStore((s) => s.setSnapEnabled);

  const totalFrames = getTotalFrames(videoData);
  const zoomLevel = pixelsPerFrame / 2; // 2ppf = 1x

  return (
    <div className="flex h-9 shrink-0 items-center gap-3 border-t border-[#2A2A2A] bg-[#0D0D0D] px-3">
      {/* Skip back */}
      <button
        className="text-neutral-400 hover:text-white text-sm"
        onClick={() => setCurrentFrame(Math.max(0, currentFrame - FPS))}
        title="Back 1s"
      >
        ⏮
      </button>

      {/* Play / Pause */}
      <button
        className="text-neutral-400 hover:text-white text-sm"
        onClick={() => setPlaying(!isPlaying)}
        title={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? '⏸' : '▶'}
      </button>

      {/* Skip forward */}
      <button
        className="text-neutral-400 hover:text-white text-sm"
        onClick={() => setCurrentFrame(Math.min(totalFrames, currentFrame + FPS))}
        title="Forward 1s"
      >
        ⏭
      </button>

      {/* Time display */}
      <span className="text-[11px] font-mono text-neutral-300 min-w-[80px]">
        {formatTimecode(currentFrame)} / {formatTimecode(totalFrames)}
      </span>

      <div className="flex-1" />

      {/* Zoom */}
      <label className="flex items-center gap-1.5 text-[10px] text-neutral-500">
        Zoom
        <input
          type="range"
          min={1}
          max={8}
          step={0.5}
          value={pixelsPerFrame}
          onChange={(e) => onZoomChange(Number(e.target.value))}
          className="w-20 accent-[#C9A84C]"
        />
        <span className="w-6 text-right text-neutral-400">{zoomLevel.toFixed(1)}x</span>
      </label>

      {/* Snap toggle */}
      <label className="flex items-center gap-1 text-[10px] text-neutral-500 cursor-pointer">
        <input
          type="checkbox"
          checked={snapEnabled}
          onChange={(e) => setSnapEnabled(e.target.checked)}
          className="accent-[#C9A84C]"
        />
        Snap
      </label>
    </div>
  );
}
