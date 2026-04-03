'use client';

import { useEditorStore } from '@/stores/editor-store';

export function AudioMixer() {
  const audioTracks = useEditorStore((s) => s.videoData.audio_tracks);
  const updateAudioTrack = useEditorStore((s) => s.updateAudioTrack);

  if (audioTracks.length === 0) {
    return (
      <div className="p-3 text-xs text-neutral-500">
        No audio tracks. Add voiceover or music to use the mixer.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 p-3">
      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
        Audio Mixer
      </h3>
      {audioTracks.map((track) => (
        <div key={track.id} className="flex items-center gap-2 rounded bg-[#1A1A1A] px-2 py-1.5">
          {/* Mute button */}
          <button
            className={`shrink-0 text-xs ${track.volume === 0 ? 'text-red-400' : 'text-neutral-400 hover:text-white'}`}
            onClick={() =>
              updateAudioTrack(track.id, { volume: track.volume === 0 ? 1 : 0 })
            }
            title={track.volume === 0 ? 'Unmute' : 'Mute'}
          >
            {track.volume === 0 ? '🔇' : '🔊'}
          </button>

          {/* Label */}
          <span className="w-16 shrink-0 truncate text-[10px] text-neutral-300">
            {track.label}
          </span>

          {/* Volume slider */}
          <input
            type="range"
            className="flex-1 accent-[#C9A84C]"
            min={0}
            max={1}
            step={0.01}
            value={track.volume}
            onChange={(e) =>
              updateAudioTrack(track.id, { volume: Number(e.target.value) })
            }
          />

          {/* Volume % */}
          <span className="w-8 text-right text-[10px] text-neutral-500">
            {Math.round(track.volume * 100)}%
          </span>
        </div>
      ))}
    </div>
  );
}
