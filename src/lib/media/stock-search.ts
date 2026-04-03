/**
 * Stock photo/video search via Unsplash + Pexels
 */

export interface StockResult {
  id: string;
  url: string;
  thumbnailUrl: string;
  source: 'unsplash' | 'pexels';
  photographer: string;
  type: 'photo' | 'video';
}

export async function searchStockPhotos(
  query: string,
  count: number = 5
): Promise<StockResult[]> {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) {
    throw new Error('UNSPLASH_ACCESS_KEY is not set. Add it to your environment variables.');
  }

  const params = new URLSearchParams({
    query,
    per_page: String(count),
    orientation: 'landscape',
  });

  const res = await fetch(`https://api.unsplash.com/search/photos?${params}`, {
    headers: { Authorization: `Client-ID ${key}` },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Unsplash API error (${res.status}): ${err}`);
  }

  const data = await res.json();

  return (data.results ?? []).map(
    (photo: {
      id: string;
      urls: { full: string; small: string };
      user: { name: string };
    }): StockResult => ({
      id: photo.id,
      url: photo.urls.full,
      thumbnailUrl: photo.urls.small,
      source: 'unsplash',
      photographer: photo.user.name,
      type: 'photo',
    })
  );
}

export async function searchStockVideos(
  query: string,
  count: number = 5
): Promise<StockResult[]> {
  const key = process.env.PEXELS_API_KEY;
  if (!key) {
    throw new Error('PEXELS_API_KEY is not set. Add it to your environment variables.');
  }

  const params = new URLSearchParams({
    query,
    per_page: String(count),
    orientation: 'landscape',
  });

  const res = await fetch(`https://api.pexels.com/videos/search?${params}`, {
    headers: { Authorization: key },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Pexels API error (${res.status}): ${err}`);
  }

  const data = await res.json();

  return (data.videos ?? []).map(
    (video: {
      id: number;
      video_files: { link: string; quality: string }[];
      image: string;
      user: { name: string };
    }): StockResult => {
      // Pick the best quality file (prefer HD)
      const hdFile =
        video.video_files.find((f) => f.quality === 'hd') ?? video.video_files[0];
      return {
        id: String(video.id),
        url: hdFile?.link ?? '',
        thumbnailUrl: video.image,
        source: 'pexels',
        photographer: video.user.name,
        type: 'video',
      };
    }
  );
}

export async function searchStock(
  query: string,
  type: 'photo' | 'video' | 'all' = 'all'
): Promise<StockResult[]> {
  const promises: Promise<StockResult[]>[] = [];

  if (type === 'photo' || type === 'all') {
    promises.push(searchStockPhotos(query).catch(() => []));
  }
  if (type === 'video' || type === 'all') {
    promises.push(searchStockVideos(query).catch(() => []));
  }

  const results = await Promise.all(promises);
  return results.flat();
}
