'use client';

import { TimelineClip, type ClipData } from './TimelineClip';

interface TimelineTrackProps {
  label: string;
  color: string;
  clips: ClipData[];
  pixelsPerFrame: number;
  totalFrames: number;
  selectedClipId: string | null;
  onSelectClip: (id: string) => void;
  onResizeClip?: (id: string, edge: 'left' | 'right', deltaFrames: number) => void;
}

export function TimelineTrack({
  label,
  color,
  clips,
  pixelsPerFrame,
  totalFrames,
  selectedClipId,
  onSelectClip,
  onResizeClip,
}: TimelineTrackProps) {
  const totalWidth = totalFrames * pixelsPerFrame;

  return (
    <div className="flex border-b border-[#1F1F1F]">
      {/* Track label */}
      <div className="flex w-20 shrink-0 items-center border-r border-[#1F1F1F] px-2">
        <span className="truncate text-[10px] font-medium text-neutral-400">{label}</span>
      </div>
      {/* Track content */}
      <div
        className="relative h-10"
        style={{ width: totalWidth, minWidth: '100%', backgroundColor: '#141414' }}
      >
        {clips.map((clip) => (
          <TimelineClip
            key={clip.id}
            clip={clip}
            color={color}
            pixelsPerFrame={pixelsPerFrame}
            selected={selectedClipId === clip.id}
            onSelect={onSelectClip}
            onResize={onResizeClip}
          />
        ))}
      </div>
    </div>
  );
}
