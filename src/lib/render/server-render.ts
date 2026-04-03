import { renderMedia, selectComposition } from '@remotion/renderer';
import { bundle } from '@remotion/bundler';
import path from 'path';
import type { VideoData } from '@/types/project';

export async function renderVideo(
  videoData: VideoData,
  outputPath: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  const bundled = await bundle({
    entryPoint: path.join(process.cwd(), 'src/remotion/index.ts'),
    webpackOverride: (config) => config,
  });

  const composition = await selectComposition({
    serveUrl: bundled,
    id: 'VideoComposition',
    inputProps: { videoData },
  });

  await renderMedia({
    composition,
    serveUrl: bundled,
    codec: 'h264',
    outputLocation: outputPath,
    inputProps: { videoData },
    onProgress: ({ progress }) => onProgress?.(progress),
  });

  return outputPath;
}
