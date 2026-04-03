export type SocialPlatform = 'youtube' | 'tiktok' | 'instagram' | 'facebook' | 'twitter';

export interface SocialAccount {
  id: string;
  user_id: string;
  platform: SocialPlatform;
  platform_account_id: string;
  account_name: string;
  access_token: string;
  refresh_token: string | null;
  expires_at: string | null;
  scopes: string[];
  created_at: string;
  updated_at: string;
}

export interface PublishRequest {
  projectId: string;
  platform: SocialPlatform;
  title: string;
  description: string;
  tags: string[];
  visibility: 'public' | 'private' | 'unlisted';
}

export interface PublishResult {
  platform: SocialPlatform;
  postId: string;
  postUrl: string;
  status: 'published' | 'failed';
  error: string | null;
}
