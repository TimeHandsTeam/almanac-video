import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import type { SocialPlatform } from '@/types/social';

import { exchangeCodeForTokens as youtubeExchange } from '@/lib/social/youtube';
import { exchangeCodeForTokens as tiktokExchange } from '@/lib/social/tiktok';
import { exchangeCodeForTokens as instagramExchange } from '@/lib/social/instagram';
import { exchangeCodeForTokens as facebookExchange } from '@/lib/social/facebook';
import { exchangeCodeForTokens as twitterExchange } from '@/lib/social/twitter';

const exchangeFns: Record<SocialPlatform, (code: string) => Promise<{ access_token: string; refresh_token?: string; expires_in: number }>> = {
  youtube: youtubeExchange,
  tiktok: tiktokExchange,
  instagram: instagramExchange,
  facebook: facebookExchange,
  twitter: twitterExchange,
};

async function fetchAccountInfo(platform: SocialPlatform, accessToken: string): Promise<{ id: string; name: string }> {
  switch (platform) {
    case 'youtube': {
      const res = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      const ch = data.items?.[0];
      return { id: ch?.id ?? 'unknown', name: ch?.snippet?.title ?? 'YouTube Channel' };
    }
    case 'tiktok': {
      const res = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=display_name,open_id', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      return { id: data.data?.user?.open_id ?? 'unknown', name: data.data?.user?.display_name ?? 'TikTok User' };
    }
    case 'instagram':
    case 'facebook': {
      const res = await fetch(`https://graph.facebook.com/v19.0/me?fields=id,name&access_token=${accessToken}`);
      const data = await res.json();
      return { id: data.id ?? 'unknown', name: data.name ?? `${platform} Account` };
    }
    case 'twitter': {
      const res = await fetch('https://api.twitter.com/2/users/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      return { id: data.data?.id ?? 'unknown', name: data.data?.name ?? 'X User' };
    }
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ platform: string }> }
) {
  const { platform } = await params;
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const baseUrl = `${url.protocol}//${url.host}`;

  const cookieStore = await cookies();
  const savedState = cookieStore.get('oauth_state')?.value;
  cookieStore.delete('oauth_state');

  if (!code || !state || state !== savedState) {
    return NextResponse.redirect(`${baseUrl}/settings?error=invalid_state`);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(`${baseUrl}/login`);
  }

  try {
    const exchangeFn = exchangeFns[platform as SocialPlatform];
    if (!exchangeFn) {
      return NextResponse.redirect(`${baseUrl}/settings?error=invalid_platform`);
    }

    const tokens = await exchangeFn(code);
    const accountInfo = await fetchAccountInfo(platform as SocialPlatform, tokens.access_token);

    const expiresAt = tokens.expires_in
      ? new Date(Date.now() + tokens.expires_in * 1000).toISOString()
      : null;

    // Upsert social account
    await supabase
      .from('social_accounts')
      .upsert(
        {
          user_id: user.id,
          platform,
          platform_account_id: accountInfo.id,
          account_name: accountInfo.name,
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token ?? null,
          expires_at: expiresAt,
          scopes: [],
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,platform' }
      );

    return NextResponse.redirect(`${baseUrl}/settings?connected=${platform}`);
  } catch (err) {
    console.error(`OAuth callback error for ${platform}:`, err);
    return NextResponse.redirect(`${baseUrl}/settings?error=auth_failed`);
  }
}
