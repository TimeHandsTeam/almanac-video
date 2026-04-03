import { nanoid } from 'nanoid';
import type { GenerationProgress } from '@/types/ai';
import type { Scene, VideoData, AudioTrack, CaptionElement, CaptionWord } from '@/types/project';
import { askClaude } from './claude';
import { SCRIPT_SYSTEM_PROMPT, SCENE_PLAN_SYSTEM_PROMPT } from './prompts';
import { validateScenes } from './scene-schema';
import { generateVoiceover } from '@/lib/elevenlabs/client';

const TOTAL_STEPS = 5;
const FPS = 30;

interface ScriptOutput {
  narration: string;
  sceneDescriptions: Array<{
    order: number;
    description: string;
    suggestedDurationSeconds: number;
  }>;
}

function parseJSON<T>(raw: string): T {
  // Strip markdown fences if the model wraps them
  const cleaned = raw.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();
  return JSON.parse(cleaned);
}

export async function* generateVideo(
  prompt: string,
  templateId: string | null,
): AsyncGenerator<GenerationProgress> {
  // ---- Step 1: Generate script ----
  yield { step: 1, totalSteps: TOTAL_STEPS, status: 'generating_script', message: 'Writing script...' };

  let script: ScriptOutput;
  try {
    const userPrompt = templateId
      ? `Create a video script for this prompt: "${prompt}"\nUse template style: ${templateId}`
      : `Create a video script for this prompt: "${prompt}"`;
    const raw = await askClaude(SCRIPT_SYSTEM_PROMPT, userPrompt);
    script = parseJSON<ScriptOutput>(raw);
  } catch (error) {
    yield { step: 1, totalSteps: TOTAL_STEPS, status: 'failed', message: `Script generation failed: ${(error as Error).message}` };
    return;
  }

  // ---- Step 2: Plan scenes ----
  yield { step: 2, totalSteps: TOTAL_STEPS, status: 'planning_scenes', message: 'Planning scenes...' };

  let scenes: Scene[];
  try {
    const scenePrompt = `Convert these scene descriptions into Scene[] JSON.
Narration: "${script.narration}"
Scenes:
${script.sceneDescriptions.map((s) => `${s.order}. ${s.description} (${s.suggestedDurationSeconds}s)`).join('\n')}`;
    const raw = await askClaude(SCENE_PLAN_SYSTEM_PROMPT, scenePrompt);
    const parsed = parseJSON<unknown>(raw);
    scenes = validateScenes(parsed);
  } catch (error) {
    yield { step: 2, totalSteps: TOTAL_STEPS, status: 'failed', message: `Scene planning failed: ${(error as Error).message}` };
    return;
  }

  yield { step: 2, totalSteps: TOTAL_STEPS, status: 'planning_scenes', message: 'Scenes planned.', data: scenes };

  // ---- Step 3: Generate voiceover ----
  yield { step: 3, totalSteps: TOTAL_STEPS, status: 'generating_voiceover', message: 'Generating voiceover...' };

  let audioUrl: string;
  let wordTimestamps: Array<{ word: string; start: number; end: number }>;
  try {
    const voResult = await generateVoiceover(script.narration);
    audioUrl = voResult.audioUrl;
    wordTimestamps = voResult.wordTimestamps;
  } catch (error) {
    yield { step: 3, totalSteps: TOTAL_STEPS, status: 'failed', message: `Voiceover generation failed: ${(error as Error).message}` };
    return;
  }

  // ---- Step 4: Align timing ----
  yield { step: 4, totalSteps: TOTAL_STEPS, status: 'aligning_timing', message: 'Aligning timing...' };

  try {
    const totalAudioSeconds = wordTimestamps.length > 0
      ? wordTimestamps[wordTimestamps.length - 1].end
      : scenes.reduce((sum, s) => sum + s.durationFrames / FPS, 0);
    const totalAudioFrames = Math.ceil(totalAudioSeconds * FPS);

    // Redistribute scene durations proportionally to match audio length
    const originalTotalFrames = scenes.reduce((sum, s) => sum + s.durationFrames, 0);
    if (originalTotalFrames > 0) {
      const scale = totalAudioFrames / originalTotalFrames;
      let frameOffset = 0;
      for (const scene of scenes) {
        scene.durationFrames = Math.round(scene.durationFrames * scale);
        // Adjust element durations within the scene
        for (const el of scene.elements) {
          el.durationFrames = Math.min(el.durationFrames, scene.durationFrames);
        }
        frameOffset += scene.durationFrames;
      }
    }

    // Generate CaptionElements from word timestamps, one per scene
    let wordIndex = 0;
    for (const scene of scenes) {
      const sceneStartSeconds = scenes
        .slice(0, scene.order - 1)
        .reduce((sum, s) => sum + s.durationFrames / FPS, 0);
      const sceneEndSeconds = sceneStartSeconds + scene.durationFrames / FPS;

      const captionWords: CaptionWord[] = [];
      while (wordIndex < wordTimestamps.length && wordTimestamps[wordIndex].start < sceneEndSeconds) {
        const wt = wordTimestamps[wordIndex];
        const relativeStartFrame = Math.max(0, Math.round((wt.start - sceneStartSeconds) * FPS));
        const relativeEndFrame = Math.round((Math.min(wt.end, sceneEndSeconds) - sceneStartSeconds) * FPS);
        captionWords.push({
          text: wt.word,
          startFrame: relativeStartFrame,
          endFrame: relativeEndFrame,
        });
        wordIndex++;
      }

      if (captionWords.length > 0) {
        const captionElement: CaptionElement = {
          type: 'caption',
          id: `caption-${scene.id}`,
          x: 100,
          y: 800,
          width: 1720,
          height: 200,
          rotation: 0,
          opacity: 1,
          startFrame: 0,
          durationFrames: scene.durationFrames,
          animation: null,
          words: captionWords,
          style: 'karaoke',
          fontSize: 48,
          fontFamily: 'Inter',
          color: '#FFFFFF',
          highlightColor: '#C9A84C',
          backgroundColor: null,
        };
        scene.elements.push(captionElement);
      }
    }
  } catch (error) {
    yield { step: 4, totalSteps: TOTAL_STEPS, status: 'failed', message: `Timing alignment failed: ${(error as Error).message}` };
    return;
  }

  // ---- Step 5: Compose final VideoData ----
  yield { step: 5, totalSteps: TOTAL_STEPS, status: 'composing', message: 'Composing video...' };

  const totalDurationFrames = scenes.reduce((sum, s) => sum + s.durationFrames, 0);

  const audioTrack: AudioTrack = {
    id: nanoid(),
    type: 'voiceover',
    label: 'AI Voiceover',
    src: audioUrl,
    startFrame: 0,
    durationFrames: totalDurationFrames,
    volume: 1,
    fadeIn: 0,
    fadeOut: 0,
    trimStart: 0,
    trimEnd: 0,
  };

  const videoData: VideoData = {
    id: nanoid(),
    project_id: '', // Caller sets this
    version: 1,
    scenes,
    audio_tracks: [audioTrack],
    global_settings: {
      backgroundColor: '#0A0A0A',
      fontFamily: 'Inter',
      primaryColor: '#C9A84C',
      transitionDefault: 'crossfade',
      transitionDurationFrames: 15,
    },
  };

  yield {
    step: 5,
    totalSteps: TOTAL_STEPS,
    status: 'completed',
    message: 'Video generation complete!',
    data: videoData,
  };
}
