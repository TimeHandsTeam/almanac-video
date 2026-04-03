interface WordTimestamp {
  word: string;
  start: number;
  end: number;
}

interface VoiceoverResult {
  audioUrl: string;
  wordTimestamps: WordTimestamp[];
}

export async function generateVoiceover(text: string): Promise<VoiceoverResult> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_DEFAULT_VOICE_ID ?? 'pNInz6obpgDQGcFmaJgB'; // default: Adam

  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY is not set');
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_turbo_v2_5',
        output_format: 'mp3_44100_128',
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`ElevenLabs API error (${response.status}): ${errorText}`);
  }

  const result = await response.json();

  // ElevenLabs with-timestamps endpoint returns { audio_base64, alignment }
  const audioBase64: string = result.audio_base64;
  const audioUrl = `data:audio/mpeg;base64,${audioBase64}`;

  let wordTimestamps: WordTimestamp[] = [];

  if (result.alignment?.characters && result.alignment?.character_start_times_seconds && result.alignment?.character_end_times_seconds) {
    // Build word timestamps from character-level alignment
    wordTimestamps = buildWordTimestamps(
      result.alignment.characters as string[],
      result.alignment.character_start_times_seconds as number[],
      result.alignment.character_end_times_seconds as number[],
    );
  } else {
    // Fallback: approximate timestamps by splitting text into words
    wordTimestamps = approximateTimestamps(text, estimateDuration(text));
  }

  return { audioUrl, wordTimestamps };
}

function buildWordTimestamps(
  characters: string[],
  startTimes: number[],
  endTimes: number[],
): WordTimestamp[] {
  const words: WordTimestamp[] = [];
  let currentWord = '';
  let wordStart = 0;
  let wordEnd = 0;

  for (let i = 0; i < characters.length; i++) {
    const char = characters[i];
    if (char === ' ' || char === '\n') {
      if (currentWord.length > 0) {
        words.push({ word: currentWord, start: wordStart, end: wordEnd });
        currentWord = '';
      }
    } else {
      if (currentWord.length === 0) {
        wordStart = startTimes[i];
      }
      currentWord += char;
      wordEnd = endTimes[i];
    }
  }

  if (currentWord.length > 0) {
    words.push({ word: currentWord, start: wordStart, end: wordEnd });
  }

  return words;
}

function approximateTimestamps(text: string, durationSeconds: number): WordTimestamp[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const wordDuration = durationSeconds / words.length;
  return words.map((word, i) => ({
    word,
    start: i * wordDuration,
    end: (i + 1) * wordDuration,
  }));
}

function estimateDuration(text: string): number {
  // Average speaking rate: ~150 words per minute
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return (wordCount / 150) * 60;
}
