import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { SocialPlatform } from '@/types/social';

import { uploadToYouTube, refreshYouTubeToken } from '@/lib/social/youtube';
import { uploadToTikTok, refreshTikTokToken } from '@/lib/social/tiktok';
import { uploadToInstagram, refreshInstagramToken } from '@/lib/social/instagram';
import { uploadToFacebook, refreshFacebookToken } from '@/lib/social/facebook';
import { uploadToTwitter, refreshTwitterToken } from '@/lib/social/twitter';

export const maxDuration = 120;

async function getValidToken(
  supabase: Awaited<ReturnType<typeof createClient>>,
  account: { id: string; platform: SocialPlatform; access_token: string; refresh_token: string | null; expires_at: string | null }
): Promise<string> {
  // Check if token expires within 5 minutes
  if (account.expires_at) {
    const expiresAt = new Date(account.expires_at).getTime();
    const fiveMinFromNow = Date.now() + 5 * 60 * 1000;

    if (expiresAt < fiveMinFromNow && account.refresh_token) {
      let tokens: { access_token: string; expires_in: number };

      switch (account.platform) {
        case 'youtube':
          tokens = await refreshYouTubeToken(account.refresh_token);
          break;
        case 'tiktok':
          tokens = await refreshTikTokToken(account.refresh_token);
          break;
        case 'instagram':
          tokens = await refreshInstagramToken(account.refresh_token);
          break;
        case 'facebook':
          tokens = await refreshFacebookToken(account.refresh_token);
          break;
        case 'twitter':
          tokens = await refreshTwitterToken(account.refresh_token);
          break;
      }

      const newExpiresAt = new Date(Date.now() + tokens.expires_in * 1000).toISOString();
      await supabase
        .from('social_accounts')
        .update({
          access_token: tokens.access_token,
          expires_at: newExpiresAt,
          updated_at: new Date().toISOString(),
        })
        .eq('id', account.id);

      return tokens.access_token;
    }
  }

  return account.access_token;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ platform: string }> }
) {
  const { platform } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { projectId, title, description, tags } = body as {
    projectId: string;
    title: string;
    description: string;
    tags: string[];
    visibility: string;
  };

  // Get social account
  const { data: account, error: accErr } = await supabase
    .from('social_accounts')
    .select('*')
    .eq('user_id', user.id)
    .eq('platform', platform)
    .single();

  if (accErr || !account) {
    return NextResponse.json({ error: `No ${platform} account connected` }, { status: 400 });
  }

  // Get render output URL
  const { data: renderJob } = await supabase
    .from('render_jobs')
    .select('output_path')
    .eq('project_id', projectId)
    .eq('user_id', user.id)
    .eq('status', 'completed')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (!renderJob?.output_path) {
    return NextResponse.json({ error: 'No completed render found' }, { status: 400 });
  }

  // Get signed URL for the video
  const { data: signedUrl } = await supabase.storage
    .from('videos')
    .createSignedUrl(renderJob.output_path, 3600);

  if (!signedUrl?.signedUrl) {
    return NextResponse.json({ error: 'Failed to get video URL' }, { status: 500 });
  }

  const videoUrl = signedUrl.signedUrl;

  try {
    const accessToken = await getValidToken(supabase, account as {
      id: string;
      platform: SocialPlatform;
      access_token: string;
      refresh_token: string | null;
      expires_at: string | null;
    });

    let postUrl: string;

    switch (platform as SocialPlatform) {
      case 'youtube':
        postUrl = await uploadToYouTube(accessToken, videoUrl, title, description, tags);
        break;
      case 'tiktok':
        postUrl = await uploadToTikTok(accessToken, videoUrl, `${title}\n\n${description}`);
        break;
      case 'instagram':
        postUrl = await uploadToInstagram(accessToken, videoUrl, `${title}\n\n${description}`);
        break;
      case 'facebook': {
        // Get the first page for publishing
        const pagesRes = await fetch(
          `https://graph.facebook.com/v19.0/me/accounts?access_token=${accessToken}`
        );
        const pages = await pagesRes.json();
        const pageId = pages.data?.[0]?.id;
        if (!pageId) throw new Error('No Facebook page found');
        postUrl = await uploadToFacebook(accessToken, pageId, videoUrl, title, description);
        break;
      }
      case 'twitter':
        postUrl = await uploadToTwitter(accessToken, videoUrl, title);
        break;
      default:
        return NextResponse.json({ error: 'Invalid platform' }, { status: 400 });
    }

    return NextResponse.json({ postUrl });
  } catch (err) {
    console.error(`Publish to ${platform} failed:`, err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Publish failed' },
      { status: 500 }
    );
  }
}
