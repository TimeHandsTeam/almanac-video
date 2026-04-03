interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
}

export async function exchangeCodeForTokens(code: string): Promise<TokenResponse> {
  const credentials = Buffer.from(
    `${process.env.TWITTER_CLIENT_ID!}:${process.env.TWITTER_CLIENT_SECRET!}`
  ).toString('base64');

  const res = await fetch('https://api.twitter.com/2/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      code,
      redirect_uri: process.env.TWITTER_REDIRECT_URI!,
      grant_type: 'authorization_code',
      code_verifier: 'challenge',
    }),
  });
  if (!res.ok) throw new Error(`Twitter token exchange failed: ${await res.text()}`);
  return res.json();
}

export async function refreshTwitterToken(refreshToken: string): Promise<TokenResponse> {
  const credentials = Buffer.from(
    `${process.env.TWITTER_CLIENT_ID!}:${process.env.TWITTER_CLIENT_SECRET!}`
  ).toString('base64');

  const res = await fetch('https://api.twitter.com/2/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) throw new Error(`Twitter token refresh failed: ${await res.text()}`);
  return res.json();
}

export async function uploadToTwitter(
  accessToken: string,
  videoUrl: string,
  text: string
): Promise<string> {
  // Step 1: Download video
  const videoRes = await fetch(videoUrl);
  if (!videoRes.ok) throw new Error('Failed to download video for Twitter upload');
  const videoBuffer = Buffer.from(await videoRes.arrayBuffer());

  // Step 2: Initialize media upload
  const initRes = await fetch('https://upload.twitter.com/1.1/media/upload.json', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      command: 'INIT',
      total_bytes: String(videoBuffer.length),
      media_type: 'video/mp4',
      media_category: 'tweet_video',
    }),
  });
  if (!initRes.ok) throw new Error(`Twitter media init failed: ${await initRes.text()}`);
  const initData = await initRes.json();
  const mediaId = initData.media_id_string;

  // Step 3: Upload chunks (5MB each)
  const chunkSize = 5 * 1024 * 1024;
  for (let i = 0; i < videoBuffer.length; i += chunkSize) {
    const chunk = videoBuffer.subarray(i, i + chunkSize);
    const formData = new FormData();
    formData.append('command', 'APPEND');
    formData.append('media_id', mediaId);
    formData.append('segment_index', String(Math.floor(i / chunkSize)));
    formData.append('media_data', Buffer.from(chunk).toString('base64'));

    const appendRes = await fetch('https://upload.twitter.com/1.1/media/upload.json', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: formData,
    });
    if (!appendRes.ok) throw new Error(`Twitter media append failed: ${await appendRes.text()}`);
  }

  // Step 4: Finalize
  const finalRes = await fetch('https://upload.twitter.com/1.1/media/upload.json', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ command: 'FINALIZE', media_id: mediaId }),
  });
  if (!finalRes.ok) throw new Error(`Twitter media finalize failed: ${await finalRes.text()}`);

  // Step 5: Wait for processing
  let processing = true;
  while (processing) {
    const statusRes = await fetch(
      `https://upload.twitter.com/1.1/media/upload.json?command=STATUS&media_id=${mediaId}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const statusData = await statusRes.json();
    if (statusData.processing_info?.state === 'succeeded' || !statusData.processing_info) {
      processing = false;
    } else if (statusData.processing_info?.state === 'failed') {
      throw new Error('Twitter video processing failed');
    } else {
      await new Promise((r) => setTimeout(r, (statusData.processing_info?.check_after_secs ?? 5) * 1000));
    }
  }

  // Step 6: Create tweet with media
  const tweetRes = await fetch('https://api.twitter.com/2/tweets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      media: { media_ids: [mediaId] },
    }),
  });
  if (!tweetRes.ok) throw new Error(`Twitter tweet creation failed: ${await tweetRes.text()}`);
  const tweet = await tweetRes.json();
  return `https://twitter.com/i/status/${tweet.data.id}`;
}
