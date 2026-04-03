import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { generateState, buildOAuthUrl } from '@/lib/social/oauth';
import type { SocialPlatform } from '@/types/social';

const VALID_PLATFORMS: SocialPlatform[] = ['youtube', 'tiktok', 'instagram', 'facebook', 'twitter'];

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ platform: string }> }
) {
  const { platform } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (!VALID_PLATFORMS.includes(platform as SocialPlatform)) {
    return NextResponse.json({ error: 'Invalid platform' }, { status: 400 });
  }

  const state = generateState();
  const cookieStore = await cookies();
  cookieStore.set('oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600, // 10 minutes
    path: '/',
  });

  const url = buildOAuthUrl(platform as SocialPlatform, state);
  return NextResponse.redirect(url);
}
