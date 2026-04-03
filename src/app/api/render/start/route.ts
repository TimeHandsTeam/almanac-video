import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { renderVideo } from '@/lib/render/server-render';
import path from 'path';
import os from 'os';
import fs from 'fs';

export const maxDuration = 300; // 5 min timeout for rendering

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { projectId } = body as { projectId: string };
  if (!projectId) {
    return NextResponse.json({ error: 'projectId is required' }, { status: 400 });
  }

  // Verify project ownership
  const { data: project, error: projectErr } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single();

  if (projectErr || !project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  // Get video data
  const { data: videoData, error: videoErr } = await supabase
    .from('video_data')
    .select('*')
    .eq('project_id', projectId)
    .order('version', { ascending: false })
    .limit(1)
    .single();

  if (videoErr || !videoData) {
    return NextResponse.json({ error: 'No video data found' }, { status: 404 });
  }

  // Create render job
  const { data: renderJob, error: jobErr } = await supabase
    .from('render_jobs')
    .insert({
      project_id: projectId,
      user_id: user.id,
      status: 'queued',
      progress: 0,
    })
    .select()
    .single();

  if (jobErr || !renderJob) {
    return NextResponse.json({ error: 'Failed to create render job' }, { status: 500 });
  }

  const renderId = renderJob.id;

  // Kick off render (inline for MVP)
  (async () => {
    const outputPath = path.join(os.tmpdir(), `render-${renderId}.mp4`);
    try {
      // Update status to rendering
      await supabase
        .from('render_jobs')
        .update({ status: 'rendering' })
        .eq('id', renderId);

      await renderVideo(videoData, outputPath, async (progress) => {
        await supabase
          .from('render_jobs')
          .update({ progress: Math.round(progress * 100) })
          .eq('id', renderId);
      });

      // Upload to Supabase Storage
      const fileBuffer = fs.readFileSync(outputPath);
      const storagePath = `renders/${user.id}/${renderId}.mp4`;

      const { error: uploadErr } = await supabase.storage
        .from('videos')
        .upload(storagePath, fileBuffer, {
          contentType: 'video/mp4',
          upsert: true,
        });

      if (uploadErr) throw uploadErr;

      // Update render job as complete
      await supabase
        .from('render_jobs')
        .update({
          status: 'completed',
          progress: 100,
          output_path: storagePath,
        })
        .eq('id', renderId);

      // Update project status
      await supabase
        .from('projects')
        .update({ status: 'ready' })
        .eq('id', projectId);
    } catch (err) {
      console.error('Render failed:', err);
      await supabase
        .from('render_jobs')
        .update({
          status: 'failed',
          error_message: err instanceof Error ? err.message : 'Unknown error',
        })
        .eq('id', renderId);
    } finally {
      // Cleanup temp file
      try { fs.unlinkSync(outputPath); } catch { /* ignore */ }
    }
  })();

  return NextResponse.json({ renderId });
}
