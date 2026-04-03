import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateVideo } from '@/lib/ai/pipeline';

export const maxDuration = 120; // allow up to 2 minutes for generation

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const body = await request.json();
  const { prompt, templateId, projectId } = body as {
    prompt: string;
    templateId: string | null;
    projectId: string;
  };

  if (!prompt || !projectId) {
    return new Response(JSON.stringify({ error: 'prompt and projectId are required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Update project status to generating
  await supabase
    .from('projects')
    .update({ status: 'generating', updated_at: new Date().toISOString() })
    .eq('id', projectId)
    .eq('user_id', user.id);

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        let finalVideoData = null;

        for await (const progress of generateVideo(prompt, templateId ?? null)) {
          const sseMessage = `data: ${JSON.stringify(progress)}\n\n`;
          controller.enqueue(encoder.encode(sseMessage));

          if (progress.status === 'completed' && progress.data) {
            finalVideoData = progress.data;
          }

          if (progress.status === 'failed') {
            await supabase
              .from('projects')
              .update({ status: 'draft', updated_at: new Date().toISOString() })
              .eq('id', projectId);
            controller.close();
            return;
          }
        }

        // Save video data to Supabase
        if (finalVideoData) {
          const videoData = finalVideoData as Record<string, unknown>;
          videoData.project_id = projectId;

          await supabase.from('video_data').upsert({
            id: videoData.id,
            project_id: projectId,
            version: videoData.version,
            scenes: videoData.scenes,
            audio_tracks: videoData.audio_tracks,
            global_settings: videoData.global_settings,
          });

          await supabase
            .from('projects')
            .update({ status: 'ready', updated_at: new Date().toISOString() })
            .eq('id', projectId);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        const errorEvent = `data: ${JSON.stringify({ step: 0, totalSteps: 5, status: 'failed', message: errorMessage })}\n\n`;
        controller.enqueue(encoder.encode(errorEvent));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
