import { AbsoluteFill, Img } from 'remotion';

interface ImageSceneProps {
  src: string;
  fit: 'cover' | 'contain';
}

export const ImageScene: React.FC<ImageSceneProps> = ({ src, fit }) => {
  return (
    <AbsoluteFill>
      <Img
        src={src}
        style={{
          width: '100%',
          height: '100%',
          objectFit: fit,
        }}
      />
    </AbsoluteFill>
  );
};
