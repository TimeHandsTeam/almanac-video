import { AbsoluteFill, Audio, Series } from 'remotion';
import { SceneRenderer } from './scenes/SceneRenderer';
import type { VideoData } from '@/types/project';

interface VideoCompositionProps {
  videoData: VideoData;
}

export const VideoComposition: React.FC<VideoCompositionProps> = ({ videoData }) => {
  const { scenes, audio_tracks, global_settings } = videoData;

  const sortedScenes = [...scenes].sort((a, b) => a.order - b.order);

  return (
    <AbsoluteFill style={{ backgroundColor: global_settings.backgroundColor }}>
      <Series>
        {sortedScenes.map((scene) => (
          <Series.Sequence key={scene.id} durationInFrames={scene.durationFrames}>
            <SceneRenderer scene={scene} globalSettings={global_settings} />
          </Series.Sequence>
        ))}
      </Series>

      {audio_tracks.map((track) => (
        <Audio
          key={track.id}
          src={track.src}
          startFrom={track.trimStart}
          endAt={track.trimStart + track.durationFrames}
          volume={(f) => {
            const localFrame = f - track.startFrame;
            if (localFrame < 0 || localFrame > track.durationFrames) return 0;
            let vol = track.volume;
            if (track.fadeIn > 0 && localFrame < track.fadeIn) {
              vol *= localFrame / track.fadeIn;
            }
            if (track.fadeOut > 0 && localFrame > track.durationFrames - track.fadeOut) {
              vol *= (track.durationFrames - localFrame) / track.fadeOut;
            }
            return Math.max(0, Math.min(1, vol));
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
