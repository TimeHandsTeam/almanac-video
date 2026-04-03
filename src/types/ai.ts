export type GenerationStep = 'generating_script' | 'planning_scenes' | 'generating_voiceover' | 'aligning_timing' | 'composing' | 'completed' | 'failed';

export interface GenerationJob {
  id: string;
  project_id: string;
  user_id: string;
  status: GenerationStep;
  prompt: string;
  template_id: string | null;
  script: string | null;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface GenerationProgress {
  step: number;
  totalSteps: number;
  status: GenerationStep;
  message: string;
  data?: unknown;
}
