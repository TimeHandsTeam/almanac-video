/**
 * AI Video Generation via Runway ML (Gen-3)
 */

const RUNWAY_API_URL = 'https://api.runwayml.com/v1/text_to_video';
const POLL_INTERVAL_MS = 5000;
const TIMEOUT_MS = 180_000; // 3 minutes

export async function generateVideoClip(
  prompt: string,
  durationSeconds: number = 5
): Promise<string> {
  const key = process.env.RUNWAY_API_KEY;
  if (!key) {
    throw new Error('RUNWAY_API_KEY is not set. Add it to your environment variables.');
  }

  // Create video generation task
  const createRes = await fetch(RUNWAY_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      duration: durationSeconds,
      ratio: '16:9',
    }),
  });

  if (!createRes.ok) {
    const err = await createRes.text();
    throw new Error(`Runway API error (${createRes.status}): ${err}`);
  }

  const task = await createRes.json();
  const taskId: string = task.id;

  if (!taskId) {
    throw new Error('No task ID returned from Runway API');
  }

  // Poll for completion
  const pollUrl = `https://api.runwayml.com/v1/tasks/${taskId}`;
  const deadline = Date.now() + TIMEOUT_MS;

  while (Date.now() < deadline) {
    const pollRes = await fetch(pollUrl, {
      headers: { Authorization: `Bearer ${key}` },
    });

    if (!pollRes.ok) {
      throw new Error(`Runway poll error (${pollRes.status})`);
    }

    const result = await pollRes.json();

    if (result.status === 'SUCCEEDED') {
      const videoUrl = result.output?.[0] ?? result.output?.video;
      if (!videoUrl) throw new Error('No video URL in Runway output');
      return videoUrl;
    }

    if (result.status === 'FAILED' || result.status === 'CANCELLED') {
      throw new Error(
        `Video generation ${result.status}: ${result.error ?? 'unknown error'}`
      );
    }

    // Wait before polling again
    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
  }

  throw new Error('Video generation timed out after 3 minutes');
}
