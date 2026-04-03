'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Player, type PlayerRef, type CallbackListener } from '@remotion/player';
import { VideoComposition } from '@/remotion/VideoComposition';
import { useEditorStore } from '@/stores/editor-store';
import { getTotalFrames } from '@/stores/editor-store';

export function PreviewPanel() {
  const videoData = useEditorStore((s) => s.videoData);
  const isPlaying = useEditorStore((s) => s.isPlaying);
  const currentFrame = useEditorStore((s) => s.currentFrame);
  const setPlaying = useEditorStore((s) => s.setPlaying);
  const setCurrentFrame = useEditorStore((s) => s.setCurrentFrame);

  const playerRef = useRef<PlayerRef>(null);

  const totalFrames = useMemo(() => Math.max(getTotalFrames(videoData), 1), [videoData]);

  // Sync frame updates from the player via event listener on the ref
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const onFrameUpdate: CallbackListener<'frameupdate'> = (e) => {
      setCurrentFrame(e.detail.frame);
    };
    const onPlay: CallbackListener<'play'> = () => setPlaying(true);
    const onPause: CallbackListener<'pause'> = () => setPlaying(false);

    player.addEventListener('frameupdate', onFrameUpdate);
    player.addEventListener('play', onPlay);
    player.addEventListener('pause', onPause);

    return () => {
      player.removeEventListener('frameupdate', onFrameUpdate);
      player.removeEventListener('play', onPlay);
      player.removeEventListener('pause', onPause);
    };
  }, [setCurrentFrame, setPlaying]);

  const handlePlayPause = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
  }, [isPlaying]);

  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const frame = parseInt(e.target.value, 10);
      setCurrentFrame(frame);
      playerRef.current?.seekTo(frame);
    },
    [setCurrentFrame]
  );

  const formatTime = (frame: number, fps: number = 30) => {
    const totalSeconds = Math.floor(frame / fps);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    const f = frame % fps;
    return `${m}:${String(s).padStart(2, '0')}.${String(f).padStart(2, '0')}`;
  };

  return (
    <div className="flex h-full flex-col items-center justify-center bg-[#0A0A0A] p-4">
      {/* Player container */}
      <div className="relative w-full max-w-[800px] aspect-video bg-black rounded overflow-hidden">
        <Player
          ref={playerRef}
          component={VideoComposition}
          inputProps={{ videoData }}
          durationInFrames={totalFrames}
          compositionWidth={1920}
          compositionHeight={1080}
          fps={30}
          style={{ width: '100%', height: '100%' }}
        />
      </div>

      {/* Controls */}
      <div className="mt-3 flex w-full max-w-[800px] items-center gap-3">
        <button
          onClick={handlePlayPause}
          className="flex h-8 w-8 items-center justify-center rounded bg-[#2A2A2A] text-white hover:bg-[#3A3A3A] transition-colors"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
              <rect x="2" y="1" width="3.5" height="12" rx="1" />
              <rect x="8.5" y="1" width="3.5" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
              <path d="M3 1.5v11l9-5.5z" />
            </svg>
          )}
        </button>

        <span className="text-xs text-neutral-400 w-20 text-center font-mono">
          {formatTime(currentFrame)}
        </span>

        <input
          type="range"
          min={0}
          max={totalFrames - 1}
          value={currentFrame}
          onChange={handleSeek}
          className="flex-1 h-1 appearance-none bg-[#2A2A2A] rounded cursor-pointer accent-[#C9A84C]"
        />

        <span className="text-xs text-neutral-400 w-20 text-center font-mono">
          {formatTime(totalFrames)}
        </span>
      </div>
    </div>
  );
}
