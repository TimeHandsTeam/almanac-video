import { createClient } from '@/lib/supabase/server';
import { EditorLayout } from '@/components/editor/EditorLayout';
import type { VideoData } from '@/types/project';

interface EditorPageProps {
  params: Promise<{ projectId: string }>;
}

export default async function EditorPage({ params }: EditorPageProps) {
  const { projectId } = await params;
  const supabase = await createClient();

  let videoData: VideoData | null = null;

  try {
    const { data } = await supabase
      .from('video_data')
      .select('*')
      .eq('project_id', projectId)
      .order('version', { ascending: false })
      .limit(1)
      .single();

    if (data) {
      videoData = data as VideoData;
    }
  } catch {
    // Will fall back to sample data in EditorLayout
  }

  return <EditorLayout projectId={projectId} initialVideoData={videoData} />;
}
