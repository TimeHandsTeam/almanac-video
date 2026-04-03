import { registerRoot, Composition } from 'remotion';
import { VideoComposition } from './VideoComposition';
import type { VideoData } from '@/types/project';

const Root: React.FC = () => {
  return (
    <Composition
      id="VideoComposition"
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      component={VideoComposition as any}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        videoData: {
          id: 'default',
          project_id: 'default',
          version: 1,
          scenes: [],
          audio_tracks: [],
          global_settings: {
            backgroundColor: '#000000',
            fontFamily: 'Inter',
            primaryColor: '#C9A84C',
            transitionDefault: 'none',
            transitionDurationFrames: 15,
          },
        } satisfies VideoData,
      }}
    />
  );
};

registerRoot(Root);
