/**
 * AI Image Generation via Replicate (Flux model)
 */

const REPLICATE_API_URL = 'https://api.replicate.com/v1/predictions';
const POLL_INTERVAL_MS = 3000;
const TIMEOUT_MS = 120_000; // 2 minutes

export async function generateImage(prompt: string): Promise<string> {
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) {
    throw new Error('REPLICATE_API_TOKEN is not set. Add it to your environment variables.');
  }

  // Create prediction
  const createRes = await fetch(REPLICATE_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      version: undefined,
      model: 'black-forest-labs/flux-schnell',
      input: {
        prompt,
        num_outputs: 1,
        aspect_ratio: '16:9',
      },
    }),
  });

  if (!createRes.ok) {
    const err = await createRes.text();
    throw new Error(`Replicate API error (${createRes.status}): ${err}`);
  }

  const prediction = await createRes.json();
  const pollUrl: string = prediction.urls?.get ?? `${REPLICATE_API_URL}/${prediction.id}`;

  // Poll for completion
  const deadline = Date.now() + TIMEOUT_MS;
  while (Date.now() < deadline) {
    const pollRes = await fetch(pollUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!pollRes.ok) {
      throw new Error(`Replicate poll error (${pollRes.status})`);
    }

    const result = await pollRes.json();

    if (result.status === 'succeeded') {
      const output = result.output;
      // Flux returns an array of URLs
      const imageUrl = Array.isArray(output) ? output[0] : output;
      if (!imageUrl) throw new Error('No image URL in Replicate output');
      return imageUrl;
    }

    if (result.status === 'failed' || result.status === 'canceled') {
      throw new Error(`Image generation ${result.status}: ${result.error ?? 'unknown error'}`);
    }

    // Wait before polling again
    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
  }

  throw new Error('Image generation timed out after 2 minutes');
}
