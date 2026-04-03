import { AbsoluteFill } from 'remotion';

interface ColorSceneProps {
  color: string;
}

export const ColorScene: React.FC<ColorSceneProps> = ({ color }) => {
  return <AbsoluteFill style={{ backgroundColor: color }} />;
};
