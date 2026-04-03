'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { GenerationProgress as GenerationProgressType, GenerationStep } from '@/types/ai';

interface Props {
  projectId: string;
  prompt: string;
  templateId: string | null;
}

const STEP_LABELS: Record<GenerationStep, string> = {
  generating_script: 'Writing script...',
  planning_scenes: 'Planning scenes...',
  generating_voiceover: 'Generating voiceover...',
  aligning_timing: 'Aligning timing...',
  composing: 'Composing video...',
  completed: 'Done!',
  failed: 'Generation failed',
};

const STEP_ORDER: GenerationStep[] = [
  'generating_script',
  'planning_scenes',
  'generating_voiceover',
  'aligning_timing',
  'composing',
  'completed',
];

export default function GenerationProgress({ projectId, prompt, templateId }: Props) {
  const router = useRouter();
  const [progress, setProgress] = useState<GenerationProgressType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);

  const startGeneration = useCallback(async () => {
    if (started) return;
    setStarted(true);

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, templateId, projectId }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'Failed to start generation');
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        setError('No response stream');
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6)) as GenerationProgressType;
              setProgress(data);

              if (data.status === 'failed') {
                setError(data.message);
                return;
              }

              if (data.status === 'completed') {
                setTimeout(() => {
                  router.push(`/editor/${projectId}`);
                }, 1500);
                return;
              }
            } catch {
              // skip malformed SSE
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
    }
  }, [projectId, prompt, templateId, started, router]);

  useEffect(() => {
    startGeneration();
  }, [startGeneration]);

  const currentStepIndex = progress
    ? STEP_ORDER.indexOf(progress.status)
    : -1;
  const progressPercent = progress
    ? Math.round((progress.step / progress.totalSteps) * 100)
    : 0;

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
      <h2 className="text-2xl font-bold text-white mb-8">Generating Your Video</h2>

      <div className="w-full max-w-md space-y-4 mb-8">
        {STEP_ORDER.slice(0, -1).map((step, index) => {
          const isActive = step === progress?.status;
          const isCompleted = currentStepIndex > index;
          const isPending = currentStepIndex < index;

          return (
            <div key={step} className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-colors duration-300 ${
                  isCompleted
                    ? 'bg-[#C9A84C] text-black'
                    : isActive
                      ? 'bg-[#C9A84C]/20 text-[#C9A84C] ring-2 ring-[#C9A84C]'
                      : 'bg-white/10 text-white/40'
                }`}
              >
                {isCompleted ? '✓' : index + 1}
              </div>
              <span
                className={`text-sm transition-colors duration-300 ${
                  isActive
                    ? 'text-[#C9A84C] font-medium'
                    : isCompleted
                      ? 'text-white/70'
                      : isPending
                        ? 'text-white/30'
                        : 'text-white/50'
                }`}
              >
                {STEP_LABELS[step]}
              </span>
              {isActive && (
                <div className="ml-auto">
                  <div className="w-4 h-4 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-md">
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#C9A84C] rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="text-white/50 text-xs mt-2 text-center">{progressPercent}% complete</p>
      </div>

      {progress?.status === 'completed' && (
        <p className="text-[#C9A84C] font-medium mt-6 animate-pulse">
          Redirecting to editor...
        </p>
      )}

      {error && (
        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg max-w-md">
          <p className="text-red-400 text-sm">{error}</p>
          <button
            onClick={() => {
              setError(null);
              setStarted(false);
              setProgress(null);
            }}
            className="mt-2 text-sm text-[#C9A84C] hover:underline"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
