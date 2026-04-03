import { AbsoluteFill } from 'remotion';
import { ColorScene } from './ColorScene';
import { GradientScene } from './GradientScene';
import { ImageScene } from './ImageScene';
import { TextOverlay } from '../elements/TextOverlay';
import { CaptionTrack } from '../elements/CaptionTrack';
import type { Scene, GlobalSettings } from '@/types/project';

interface SceneRendererProps {
  scene: Scene;
  globalSettings: GlobalSettings;
}

export const SceneRenderer: React.FC<SceneRendererProps> = ({ scene, globalSettings }) => {
  const renderBackground = () => {
    switch (scene.background.type) {
      case 'color':
        return <ColorScene color={scene.background.color} />;
      case 'gradient':
        return (
          <GradientScene
            colors={scene.background.colors}
            direction={scene.background.direction}
          />
        );
      case 'image':
        return <ImageScene src={scene.background.src} fit={scene.background.fit} />;
      case 'video':
        // Video background placeholder — renders as black for now
        return <ColorScene color="#000000" />;
      default:
        return <ColorScene color={globalSettings.backgroundColor} />;
    }
  };

  return (
    <AbsoluteFill>
      {renderBackground()}

      {scene.elements.map((element) => {
        switch (element.type) {
          case 'text':
            return <TextOverlay key={element.id} element={element} />;
          case 'caption':
            return <CaptionTrack key={element.id} element={element} />;
          default:
            return null;
        }
      })}
    </AbsoluteFill>
  );
};
