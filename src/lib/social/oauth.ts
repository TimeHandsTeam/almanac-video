import type { SocialPlatform } from '@/types/social';

export function generateState(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');
}

const OAUTH_CONFIGS: Record<SocialPlatform, { authUrl: string; scopes: string[] }> = {
  youtube: {
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    scopes: [
      'https://www.googleapis.com/auth/youtube.upload',
      'https://www.googleapis.com/auth/youtube.readonly',
    ],
  },
  tiktok: {
    authUrl: 'https://www.tiktok.com/v2/auth/authorize/',
    scopes: ['user.info.basic', 'video.publish', 'video.upload'],
  },
  instagram: {
    authUrl: 'https://www.facebook.com/v19.0/dialog/oauth',
    scopes: [
      'instagram_basic',
      'instagram_content_publish',
      'pages_show_list',
      'pages_read_engagement',
    ],
  },
  facebook: {
    authUrl: 'https://www.facebook.com/v19.0/dialog/oauth',
    scopes: ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'publish_video'],
  },
  twitter: {
    authUrl: 'https://twitter.com/i/oauth2/authorize',
    scopes: ['tweet.read', 'tweet.write', 'users.read', 'offline.access'],
  },
};

function getEnvVar(platform: SocialPlatform, key: 'CLIENT_ID' | 'REDIRECT_URI'): string {
  const envKey = `${platform.toUpperCase()}_${key}`;
  const value = process.env[envKey];
  if (!value) throw new Error(`Missing environment variable: ${envKey}`);
  return value;
}

export function buildOAuthUrl(platform: SocialPlatform, state: string): string {
  const config = OAUTH_CONFIGS[platform];
  const clientId = getEnvVar(platform, 'CLIENT_ID');
  const redirectUri = getEnvVar(platform, 'REDIRECT_URI');

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    response_type: 'code',
  });

  if (platform === 'tiktok') {
    params.set('scope', config.scopes.join(','));
  } else if (platform === 'twitter') {
    params.set('scope', config.scopes.join(' '));
    params.set('code_challenge', 'challenge');
    params.set('code_challenge_method', 'plain');
  } else {
    params.set('scope', config.scopes.join(' '));
  }

  if (platform === 'youtube') {
    params.set('access_type', 'offline');
    params.set('prompt', 'consent');
  }

  return `${config.authUrl}?${params.toString()}`;
}
