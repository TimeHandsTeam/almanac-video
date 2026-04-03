import { AbsoluteFill } from 'remotion';

interface GradientSceneProps {
  colors: string[];
  direction: number;
}

export const GradientScene: React.FC<GradientSceneProps> = ({ colors, direction }) => {
  const gradient = `linear-gradient(${direction}deg, ${colors.join(', ')})`;

  return <AbsoluteFill style={{ background: gradient }} />;
};
