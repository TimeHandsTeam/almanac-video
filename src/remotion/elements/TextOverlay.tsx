import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';
import type { TextElement, AnimationEffect } from '@/types/project';

interface TextOverlayProps {
  element: TextElement;
}

function getEasing(easing: AnimationEffect['easing']) {
  switch (easing) {
    case 'ease-in':
      return Easing.in(Easing.ease);
    case 'ease-out':
      return Easing.out(Easing.ease);
    case 'ease-in-out':
      return Easing.inOut(Easing.ease);
    case 'spring':
      return Easing.out(Easing.back(1.5));
    default:
      return Easing.linear;
  }
}

function getEntranceStyle(effect: AnimationEffect, progress: number) {
  switch (effect.type) {
    case 'fade':
      return { opacity: progress };
    case 'slide-up':
      return { opacity: progress, transform: `translateY(${(1 - progress) * 40}px)` };
    case 'slide-down':
      return { opacity: progress, transform: `translateY(${(progress - 1) * 40}px)` };
    case 'slide-left':
      return { opacity: progress, transform: `translateX(${(1 - progress) * 40}px)` };
    case 'slide-right':
      return { opacity: progress, transform: `translateX(${(progress - 1) * 40}px)` };
    case 'scale':
      return { opacity: progress, transform: `scale(${0.5 + progress * 0.5})` };
    case 'bounce':
      return { opacity: progress, transform: `scale(${0.5 + progress * 0.5})` };
    default:
      return { opacity: progress };
  }
}

function getExitStyle(effect: AnimationEffect, progress: number) {
  const inv = 1 - progress;
  switch (effect.type) {
    case 'fade':
      return { opacity: inv };
    case 'slide-up':
      return { opacity: inv, transform: `translateY(${-progress * 40}px)` };
    case 'slide-down':
      return { opacity: inv, transform: `translateY(${progress * 40}px)` };
    case 'slide-left':
      return { opacity: inv, transform: `translateX(${-progress * 40}px)` };
    case 'slide-right':
      return { opacity: inv, transform: `translateX(${progress * 40}px)` };
    case 'scale':
      return { opacity: inv, transform: `scale(${1 - progress * 0.5})` };
    default:
      return { opacity: inv };
  }
}

export const TextOverlay: React.FC<TextOverlayProps> = ({ element }) => {
  const frame = useCurrentFrame();
  const localFrame = frame - element.startFrame;

  if (localFrame < 0 || localFrame >= element.durationFrames) return null;

  let animStyle: React.CSSProperties = {};

  const entrance = element.animation?.entrance;
  if (entrance && localFrame < entrance.durationFrames) {
    const progress = interpolate(localFrame, [0, entrance.durationFrames], [0, 1], {
      easing: getEasing(entrance.easing),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    animStyle = getEntranceStyle(entrance, progress);
  }

  const exit = element.animation?.exit;
  if (exit) {
    const exitStart = element.durationFrames - exit.durationFrames;
    if (localFrame >= exitStart) {
      const progress = interpolate(
        localFrame,
        [exitStart, element.durationFrames],
        [0, 1],
        {
          easing: getEasing(exit.easing),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }
      );
      animStyle = { ...animStyle, ...getExitStyle(exit, progress) };
    }
  }

  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: `${element.x}%`,
          top: `${element.y}%`,
          width: `${element.width}%`,
          height: `${element.height}%`,
          transform: `rotate(${element.rotation}deg)`,
          opacity: element.opacity,
          display: 'flex',
          alignItems: 'center',
          justifyContent:
            element.textAlign === 'center'
              ? 'center'
              : element.textAlign === 'right'
                ? 'flex-end'
                : 'flex-start',
          ...animStyle,
        }}
      >
        <span
          style={{
            fontSize: element.fontSize,
            fontFamily: element.fontFamily,
            fontWeight: element.fontWeight,
            color: element.color,
            backgroundColor: element.backgroundColor ?? undefined,
            textAlign: element.textAlign,
            lineHeight: element.lineHeight,
            letterSpacing: element.letterSpacing,
            width: '100%',
            padding: '0.25em',
          }}
        >
          {element.content}
        </span>
      </div>
    </AbsoluteFill>
  );
};
