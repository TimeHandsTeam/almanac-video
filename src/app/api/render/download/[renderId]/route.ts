import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ renderId: string }> }
) {
  const { renderId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: job, error } = await supabase
    .from('render_jobs')
    .select('id, status, output_path')
    .eq('id', renderId)
    .eq('user_id', user.id)
    .single();

  if (error || !job) {
    return NextResponse.json({ error: 'Render job not found' }, { status: 404 });
  }

  if (job.status !== 'completed' || !job.output_path) {
    return NextResponse.json({ error: 'Render not complete' }, { status: 400 });
  }

  const { data: signedUrl, error: urlErr } = await supabase.storage
    .from('videos')
    .createSignedUrl(job.output_path, 3600); // 1 hour expiry

  if (urlErr || !signedUrl) {
    return NextResponse.json({ error: 'Failed to generate download URL' }, { status: 500 });
  }

  return NextResponse.json({ downloadUrl: signedUrl.signedUrl });
}
