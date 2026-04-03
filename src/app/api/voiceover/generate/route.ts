import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateVoiceover } from '@/lib/elevenlabs/client';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { text } = body as { text: string };

  if (!text || typeof text !== 'string') {
    return NextResponse.json({ error: 'text is required' }, { status: 400 });
  }

  try {
    const result = await generateVoiceover(text);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Voiceover generation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
