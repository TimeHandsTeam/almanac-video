interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
}

export async function exchangeCodeForTokens(code: string): Promise<TokenResponse> {
  const res = await fetch('https://graph.facebook.com/v19.0/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.FACEBOOK_CLIENT_ID!,
      client_secret: process.env.FACEBOOK_CLIENT_SECRET!,
      redirect_uri: process.env.FACEBOOK_REDIRECT_URI!,
      grant_type: 'authorization_code',
    }),
  });
  if (!res.ok) throw new Error(`Facebook token exchange failed: ${await res.text()}`);
  const data = await res.json();
  return {
    access_token: data.access_token,
    expires_in: data.expires_in ?? 5184000,
  };
}

export async function refreshFacebookToken(refreshToken: string): Promise<TokenResponse> {
  const url = new URL('https://graph.facebook.com/v19.0/oauth/access_token');
  url.searchParams.set('grant_type', 'fb_exchange_token');
  url.searchParams.set('client_id', process.env.FACEBOOK_CLIENT_ID!);
  url.searchParams.set('client_secret', process.env.FACEBOOK_CLIENT_SECRET!);
  url.searchParams.set('fb_exchange_token', refreshToken);

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Facebook token refresh failed: ${await res.text()}`);
  const data = await res.json();
  return {
    access_token: data.access_token,
    expires_in: data.expires_in,
  };
}

export async function uploadToFacebook(
  accessToken: string,
  pageId: string,
  videoUrl: string,
  title: string,
  description: string
): Promise<string> {
  // Step 1: Get page access token
  const pageRes = await fetch(
    `https://graph.facebook.com/v19.0/${pageId}?fields=access_token&access_token=${accessToken}`
  );
  if (!pageRes.ok) throw new Error('Failed to get page access token');
  const pageData = await pageRes.json();
  const pageAccessToken = pageData.access_token;

  // Step 2: Upload video to page
  const uploadRes = await fetch(
    `https://graph.facebook.com/v19.0/${pageId}/videos`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        file_url: videoUrl,
        title,
        description,
        access_token: pageAccessToken,
      }),
    }
  );

  if (!uploadRes.ok) throw new Error(`Facebook upload failed: ${await uploadRes.text()}`);
  const result = await uploadRes.json();
  return `https://www.facebook.com/${pageId}/videos/${result.id}`;
}
