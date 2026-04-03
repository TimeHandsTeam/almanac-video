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
      client_id: process.env.INSTAGRAM_CLIENT_ID!,
      client_secret: process.env.INSTAGRAM_CLIENT_SECRET!,
      redirect_uri: process.env.INSTAGRAM_REDIRECT_URI!,
      grant_type: 'authorization_code',
    }),
  });
  if (!res.ok) throw new Error(`Instagram token exchange failed: ${await res.text()}`);
  const data = await res.json();
  return {
    access_token: data.access_token,
    expires_in: data.expires_in ?? 5184000,
  };
}

export async function refreshInstagramToken(refreshToken: string): Promise<TokenResponse> {
  const url = new URL('https://graph.instagram.com/refresh_access_token');
  url.searchParams.set('grant_type', 'ig_refresh_token');
  url.searchParams.set('access_token', refreshToken);

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Instagram token refresh failed: ${await res.text()}`);
  const data = await res.json();
  return {
    access_token: data.access_token,
    expires_in: data.expires_in,
  };
}

export async function uploadToInstagram(
  accessToken: string,
  videoUrl: string,
  caption: string
): Promise<string> {
  // Step 1: Get the Instagram business account ID from Pages
  const pagesRes = await fetch(
    `https://graph.facebook.com/v19.0/me/accounts?access_token=${accessToken}`
  );
  if (!pagesRes.ok) throw new Error('Failed to fetch Facebook pages');
  const pages = await pagesRes.json();
  const pageId = pages.data?.[0]?.id;
  if (!pageId) throw new Error('No Facebook page found');

  const igRes = await fetch(
    `https://graph.facebook.com/v19.0/${pageId}?fields=instagram_business_account&access_token=${accessToken}`
  );
  if (!igRes.ok) throw new Error('Failed to fetch Instagram account');
  const igData = await igRes.json();
  const igAccountId = igData.instagram_business_account?.id;
  if (!igAccountId) throw new Error('No Instagram business account linked');

  // Step 2: Create media container (Reel)
  const containerRes = await fetch(
    `https://graph.facebook.com/v19.0/${igAccountId}/media`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        media_type: 'REELS',
        video_url: videoUrl,
        caption,
        access_token: accessToken,
      }),
    }
  );
  if (!containerRes.ok) throw new Error(`Instagram container creation failed: ${await containerRes.text()}`);
  const container = await containerRes.json();

  // Step 3: Poll until container is ready (max 60s)
  let status = 'IN_PROGRESS';
  let attempts = 0;
  while (status === 'IN_PROGRESS' && attempts < 30) {
    await new Promise((r) => setTimeout(r, 2000));
    const statusRes = await fetch(
      `https://graph.facebook.com/v19.0/${container.id}?fields=status_code&access_token=${accessToken}`
    );
    const statusData = await statusRes.json();
    status = statusData.status_code;
    attempts++;
  }

  if (status !== 'FINISHED') throw new Error(`Instagram media processing failed: ${status}`);

  // Step 4: Publish
  const publishRes = await fetch(
    `https://graph.facebook.com/v19.0/${igAccountId}/media_publish`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: container.id,
        access_token: accessToken,
      }),
    }
  );
  if (!publishRes.ok) throw new Error(`Instagram publish failed: ${await publishRes.text()}`);
  const published = await publishRes.json();
  return `https://www.instagram.com/reel/${published.id}`;
}
