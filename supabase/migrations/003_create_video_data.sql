CREATE TABLE public.video_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1,
  scene_data JSONB NOT NULL DEFAULT '[]'::jsonb,
  audio_tracks JSONB NOT NULL DEFAULT '[]'::jsonb,
  global_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.video_data ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own video data" ON public.video_data USING (project_id IN (SELECT id FROM public.projects WHERE user_id = auth.uid()));
CREATE INDEX idx_video_data_project ON public.video_data(project_id);
CREATE UNIQUE INDEX idx_video_data_version ON public.video_data(project_id, version);
