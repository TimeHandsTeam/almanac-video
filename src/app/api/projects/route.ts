import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { AspectRatio } from '@/types/project';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { title, aspect_ratio, template_id } = body as {
    title: string;
    aspect_ratio: AspectRatio;
    template_id?: string;
  };

  if (!title || !aspect_ratio) {
    return NextResponse.json({ error: 'title and aspect_ratio are required' }, { status: 400 });
  }

  // Create project
  const { data: project, error: projectError } = await supabase
    .from('projects')
    .insert({
      user_id: user.id,
      title,
      aspect_ratio,
      template_id: template_id || null,
      status: 'draft',
      fps: 30,
    })
    .select()
    .single();

  if (projectError) return NextResponse.json({ error: projectError.message }, { status: 500 });

  // Build initial scenes
  let scenes: unknown[] = [];
  let audioTracks: unknown[] = [];

  if (template_id) {
    // Fetch template from our registry
    const { templates } = await import('@/lib/templates/index');
    const template = templates.find((t) => t.id === template_id);
    if (template) {
      scenes = template.defaultScenes;
      audioTracks = template.defaultAudioTracks;
    }
  }

  // Create initial video_data
  const { error: vdError } = await supabase.from('video_data').insert({
    project_id: project.id,
    version: 1,
    scenes: scenes.length > 0 ? scenes : [],
    audio_tracks: audioTracks,
    global_settings: {
      backgroundColor: '#0A0A0A',
      fontFamily: 'system-ui',
      primaryColor: '#C9A84C',
      transitionDefault: 'crossfade',
      transitionDurationFrames: 15,
    },
  });

  if (vdError) return NextResponse.json({ error: vdError.message }, { status: 500 });

  return NextResponse.json(project, { status: 201 });
}
