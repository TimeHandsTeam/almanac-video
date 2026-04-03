import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';
import type { CaptionElement, CaptionWord } from '@/types/project';

interface CaptionTrackProps {
  element: CaptionElement;
}

function renderWord(
  word: CaptionWord,
  index: number,
  isActive: boolean,
  style: CaptionElement['style'],
  element: CaptionElement,
  frame: number
) {
  const baseStyle: React.CSSProperties = {
    display: 'inline-block',
    marginRight: '0.3em',
    color: isActive ? element.highlightColor : element.color,
    transition: 'color 0.1s',
  };

  if (style === 'karaoke') {
    return (
      <span key={index} style={{ ...baseStyle, fontWeight: isActive ? 700 : 400 }}>
        {word.text}
      </span>
    );
  }

  if (style === 'bounce' && isActive) {
    const bounceProgress = interpolate(
      frame,
      [word.startFrame, word.startFrame + 5, word.startFrame + 10],
      [1, 1.2, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    return (
      <span
        key={index}
        style={{ ...baseStyle, transform: `scale(${bounceProgress})`, display: 'inline-block' }}
      >
        {word.text}
      </span>
    );
  }

  return (
    <span key={index} style={baseStyle}>
      {word.text}
    </span>
  );
}

export const CaptionTrack: React.FC<CaptionTrackProps> = ({ element }) => {
  const frame = useCurrentFrame();
  const localFrame = frame - element.startFrame;

  if (localFrame < 0 || localFrame >= element.durationFrames) return null;

  const absoluteFrame = frame;

  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: `${element.x}%`,
          top: `${element.y}%`,
          width: `${element.width}%`,
          height: `${element.height}%`,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: element.fontSize,
          fontFamily: element.fontFamily,
          backgroundColor: element.backgroundColor ?? undefined,
          padding: '0.5em',
          opacity: element.opacity,
          transform: `rotate(${element.rotation}deg)`,
        }}
      >
        {element.words.map((word, i) => {
          const isActive = absoluteFrame >= word.startFrame && absoluteFrame <= word.endFrame;
          return renderWord(word, i, isActive, element.style, element, absoluteFrame);
        })}
      </div>
    </AbsoluteFill>
  );
};
