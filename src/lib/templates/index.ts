import type { Template, Scene, TextElement, ShapeElement } from '@/types/project';

function textEl(overrides: Partial<TextElement> & { id: string; content: string }): TextElement {
  return {
    type: 'text',
    x: 0,
    y: 0,
    width: 800,
    height: 100,
    rotation: 0,
    opacity: 1,
    startFrame: 0,
    durationFrames: 90,
    animation: { entrance: { type: 'fade', durationFrames: 15, easing: 'ease-out' }, exit: null },
    fontSize: 48,
    fontFamily: 'system-ui',
    fontWeight: 700,
    color: '#FFFFFF',
    backgroundColor: null,
    textAlign: 'center',
    lineHeight: 1.3,
    letterSpacing: 0,
    ...overrides,
  };
}

function accentTextEl(overrides: Partial<TextElement> & { id: string; content: string }): TextElement {
  return textEl({ color: '#C9A84C', fontSize: 32, fontWeight: 600, ...overrides });
}

function subtitleEl(overrides: Partial<TextElement> & { id: string; content: string }): TextElement {
  return textEl({ color: '#A0A0A0', fontSize: 24, fontWeight: 400, ...overrides });
}

function _ctaButton(id: string): ShapeElement {
  return {
    type: 'shape',
    id,
    x: 340,
    y: 700,
    width: 400,
    height: 60,
    rotation: 0,
    opacity: 1,
    startFrame: 15,
    durationFrames: 75,
    animation: { entrance: { type: 'scale', durationFrames: 15, easing: 'spring' }, exit: null },
    shapeType: 'rectangle',
    fill: '#C9A84C',
    strokeColor: 'transparent',
    strokeWidth: 0,
    borderRadius: 12,
  };
}

function scene(id: string, order: number, bg: Scene['background'], elements: Scene['elements'], durationFrames = 90): Scene {
  return {
    id,
    order,
    durationFrames,
    background: bg,
    elements,
    transition: order > 0 ? { type: 'crossfade', durationFrames: 15 } : null,
    notes: null,
  };
}

const gradientDark: Scene['background'] = { type: 'gradient', colors: ['#0A0A0A', '#1A1A1A'], direction: 180 };
const gradientGold: Scene['background'] = { type: 'gradient', colors: ['#1A1408', '#0A0A0A'], direction: 180 };
const solidDark: Scene['background'] = { type: 'color', color: '#0A0A0A' };
const solidCharcoal: Scene['background'] = { type: 'color', color: '#111111' };

// Suppress unused variable warning — gradientDark is available for future templates
void gradientDark;

export const templates: Template[] = [
  // 1. TikTok Product
  {
    id: 'tiktok-product',
    slug: 'tiktok-product',
    name: 'TikTok Product',
    description: 'Hook your audience and showcase a product in 5 punchy scenes.',
    category: 'marketing',
    aspectRatio: '9:16',
    thumbnailUrl: '',
    promptHint: 'Describe your product and its key benefit.',
    tags: ['tiktok', 'product', 'marketing', 'short-form'],
    defaultAudioTracks: [],
    defaultScenes: [
      scene('tp-1', 0, gradientGold, [
        textEl({ id: 'tp-1-hook', content: 'Wait... you need to see this', y: 400, fontSize: 56 }),
      ], 75),
      scene('tp-2', 1, solidDark, [
        textEl({ id: 'tp-2-problem', content: 'The Problem', y: 300, color: '#EF4444', fontSize: 40 }),
        subtitleEl({ id: 'tp-2-desc', content: 'Describe the pain point your audience faces', y: 420, width: 900 }),
      ]),
      scene('tp-3', 2, gradientGold, [
        textEl({ id: 'tp-3-solution', content: 'The Solution', y: 300, color: '#C9A84C', fontSize: 40 }),
        subtitleEl({ id: 'tp-3-desc', content: 'Introduce your product here', y: 420, width: 900 }),
      ]),
      scene('tp-4', 3, solidCharcoal, [
        textEl({ id: 'tp-4-demo', content: 'See it in action', y: 400, fontSize: 44 }),
      ]),
      scene('tp-5', 4, gradientGold, [
        textEl({ id: 'tp-5-cta', content: 'Get Yours Now', y: 380, color: '#C9A84C', fontSize: 52 }),
        _ctaButton('tp-5-btn'),
      ], 105),
    ],
  },

  // 2. YouTube Tutorial
  {
    id: 'youtube-tutorial',
    slug: 'youtube-tutorial',
    name: 'YouTube Tutorial',
    description: 'A structured 6-scene tutorial format for educational content.',
    category: 'education',
    aspectRatio: '16:9',
    thumbnailUrl: '',
    promptHint: 'What are you teaching? List the main steps.',
    tags: ['youtube', 'tutorial', 'education', 'long-form'],
    defaultAudioTracks: [],
    defaultScenes: [
      scene('yt-1', 0, gradientGold, [
        textEl({ id: 'yt-1-title', content: 'How To...', y: 300, fontSize: 64 }),
        subtitleEl({ id: 'yt-1-sub', content: 'A step-by-step tutorial', y: 420 }),
      ], 120),
      scene('yt-2', 1, solidDark, [
        textEl({ id: 'yt-2-setup', content: 'What You Need', y: 280, color: '#C9A84C', fontSize: 48 }),
        subtitleEl({ id: 'yt-2-desc', content: 'Prerequisites and setup instructions', y: 400, width: 1000 }),
      ]),
      scene('yt-3', 2, solidCharcoal, [
        accentTextEl({ id: 'yt-3-step', content: 'Step 1', y: 250 }),
        textEl({ id: 'yt-3-title', content: 'First step title', y: 350, fontSize: 40 }),
        subtitleEl({ id: 'yt-3-desc', content: 'Explain what to do', y: 450, width: 1000 }),
      ]),
      scene('yt-4', 3, solidDark, [
        accentTextEl({ id: 'yt-4-step', content: 'Step 2', y: 250 }),
        textEl({ id: 'yt-4-title', content: 'Second step title', y: 350, fontSize: 40 }),
        subtitleEl({ id: 'yt-4-desc', content: 'Explain what to do', y: 450, width: 1000 }),
      ]),
      scene('yt-5', 4, solidCharcoal, [
        accentTextEl({ id: 'yt-5-step', content: 'Step 3', y: 250 }),
        textEl({ id: 'yt-5-title', content: 'Third step title', y: 350, fontSize: 40 }),
        subtitleEl({ id: 'yt-5-desc', content: 'Explain what to do', y: 450, width: 1000 }),
      ]),
      scene('yt-6', 5, gradientGold, [
        textEl({ id: 'yt-6-outro', content: 'Thanks for watching!', y: 320, fontSize: 52 }),
        accentTextEl({ id: 'yt-6-sub', content: 'Like & Subscribe', y: 440 }),
      ], 120),
    ],
  },

  // 3. Instagram Reel
  {
    id: 'instagram-reel',
    slug: 'instagram-reel',
    name: 'Instagram Reel',
    description: 'Quick 4-scene reel for delivering value fast.',
    category: 'social',
    aspectRatio: '9:16',
    thumbnailUrl: '',
    promptHint: 'What value or tip are you sharing?',
    tags: ['instagram', 'reel', 'social', 'short-form'],
    defaultAudioTracks: [],
    defaultScenes: [
      scene('ir-1', 0, gradientGold, [
        textEl({ id: 'ir-1-hook', content: 'Did you know...?', y: 450, fontSize: 52 }),
      ], 60),
      scene('ir-2', 1, solidDark, [
        accentTextEl({ id: 'ir-2-num', content: '#1', y: 350, fontSize: 64 }),
        textEl({ id: 'ir-2-tip', content: 'First valuable tip', y: 480, fontSize: 36 }),
      ]),
      scene('ir-3', 2, solidCharcoal, [
        accentTextEl({ id: 'ir-3-num', content: '#2', y: 350, fontSize: 64 }),
        textEl({ id: 'ir-3-tip', content: 'Second valuable tip', y: 480, fontSize: 36 }),
      ]),
      scene('ir-4', 3, gradientGold, [
        textEl({ id: 'ir-4-cta', content: 'Follow for more!', y: 420, color: '#C9A84C', fontSize: 48 }),
        _ctaButton('ir-4-btn'),
      ], 90),
    ],
  },

  // 4. Motivational Quote
  {
    id: 'motivational-quote',
    slug: 'motivational-quote',
    name: 'Motivational Quote',
    description: 'A clean 3-scene quote card with dramatic reveal.',
    category: 'entertainment',
    aspectRatio: '1:1',
    thumbnailUrl: '',
    promptHint: 'Enter a quote and author name.',
    tags: ['quote', 'motivational', 'instagram', 'square'],
    defaultAudioTracks: [],
    defaultScenes: [
      scene('mq-1', 0, { type: 'gradient', colors: ['#0A0A0A', '#1A1408'], direction: 135 }, [
        textEl({
          id: 'mq-1-quote',
          content: '"Your inspiring quote goes here."',
          y: 300,
          fontSize: 44,
          fontWeight: 400,
          width: 900,
          animation: { entrance: { type: 'fade', durationFrames: 30, easing: 'ease-out' }, exit: null },
        }),
      ], 120),
      scene('mq-2', 1, solidDark, [
        accentTextEl({ id: 'mq-2-author', content: '- Author Name', y: 450, fontSize: 36 }),
      ], 90),
      scene('mq-3', 2, gradientGold, [
        textEl({ id: 'mq-3-cta', content: 'Share this with someone who needs it', y: 400, fontSize: 28, color: '#A0A0A0' }),
      ], 75),
    ],
  },

  // 5. News Commentary
  {
    id: 'news-commentary',
    slug: 'news-commentary',
    name: 'News Commentary',
    description: 'Break down a headline with context, analysis, and your take.',
    category: 'education',
    aspectRatio: '16:9',
    thumbnailUrl: '',
    promptHint: 'Paste a headline and add your perspective.',
    tags: ['news', 'commentary', 'analysis', 'youtube'],
    defaultAudioTracks: [],
    defaultScenes: [
      scene('nc-1', 0, { type: 'gradient', colors: ['#1A0A0A', '#0A0A0A'], direction: 180 }, [
        textEl({ id: 'nc-1-breaking', content: 'BREAKING', y: 250, color: '#EF4444', fontSize: 32, fontWeight: 800 }),
        textEl({ id: 'nc-1-headline', content: 'Your headline here', y: 350, fontSize: 52, width: 1200 }),
      ], 105),
      scene('nc-2', 1, solidDark, [
        accentTextEl({ id: 'nc-2-label', content: 'Context', y: 230 }),
        subtitleEl({ id: 'nc-2-body', content: 'Background information about the story', y: 350, width: 1100 }),
      ]),
      scene('nc-3', 2, solidCharcoal, [
        accentTextEl({ id: 'nc-3-label', content: 'Analysis', y: 230 }),
        subtitleEl({ id: 'nc-3-body', content: 'Your breakdown and interpretation', y: 350, width: 1100 }),
      ]),
      scene('nc-4', 3, solidDark, [
        textEl({ id: 'nc-4-label', content: 'Key Takeaway', y: 280, color: '#C9A84C', fontSize: 44 }),
        textEl({ id: 'nc-4-body', content: 'The most important point', y: 400, fontSize: 32, width: 1100 }),
      ]),
      scene('nc-5', 4, gradientGold, [
        textEl({ id: 'nc-5-cta', content: 'What do you think?', y: 340, fontSize: 48 }),
        accentTextEl({ id: 'nc-5-sub', content: 'Comment below', y: 440, fontSize: 28 }),
      ], 105),
    ],
  },

  // 6. Before / After
  {
    id: 'before-after',
    slug: 'before-after',
    name: 'Before / After',
    description: 'Show a dramatic transformation in 3 scenes.',
    category: 'marketing',
    aspectRatio: '9:16',
    thumbnailUrl: '',
    promptHint: 'Describe the before and after states.',
    tags: ['before-after', 'transformation', 'tiktok', 'marketing'],
    defaultAudioTracks: [],
    defaultScenes: [
      scene('ba-1', 0, solidDark, [
        textEl({ id: 'ba-1-label', content: 'BEFORE', y: 380, color: '#EF4444', fontSize: 56, fontWeight: 800 }),
        subtitleEl({ id: 'ba-1-desc', content: 'Describe the starting state', y: 500 }),
      ], 90),
      scene('ba-2', 1, { type: 'gradient', colors: ['#0A0A0A', '#C9A84C'], direction: 180 }, [
        textEl({
          id: 'ba-2-trans',
          content: '...',
          y: 450,
          fontSize: 72,
          animation: { entrance: { type: 'scale', durationFrames: 20, easing: 'spring' }, exit: null },
        }),
      ], 45),
      scene('ba-3', 2, gradientGold, [
        textEl({ id: 'ba-3-label', content: 'AFTER', y: 380, color: '#C9A84C', fontSize: 56, fontWeight: 800 }),
        subtitleEl({ id: 'ba-3-desc', content: 'Describe the result', y: 500 }),
      ], 105),
    ],
  },

  // 7. Listicle Top 5
  {
    id: 'listicle-top5',
    slug: 'listicle-top5',
    name: 'Listicle Top 5',
    description: 'Countdown-style list with 5 items, intro, and outro.',
    category: 'entertainment',
    aspectRatio: '9:16',
    thumbnailUrl: '',
    promptHint: 'List 5 items and a catchy intro.',
    tags: ['listicle', 'top5', 'tiktok', 'reels', 'countdown'],
    defaultAudioTracks: [],
    defaultScenes: [
      scene('l5-0', 0, gradientGold, [
        textEl({ id: 'l5-0-title', content: 'Top 5...', y: 420, fontSize: 56 }),
        subtitleEl({ id: 'l5-0-sub', content: 'You won\'t believe #1', y: 540 }),
      ], 75),
      scene('l5-1', 1, solidDark, [
        accentTextEl({ id: 'l5-1-num', content: '#1', y: 350, fontSize: 72 }),
        textEl({ id: 'l5-1-item', content: 'Item 1 title', y: 500, fontSize: 36 }),
      ]),
      scene('l5-2', 2, solidCharcoal, [
        accentTextEl({ id: 'l5-2-num', content: '#2', y: 350, fontSize: 72 }),
        textEl({ id: 'l5-2-item', content: 'Item 2 title', y: 500, fontSize: 36 }),
      ]),
      scene('l5-3', 3, solidDark, [
        accentTextEl({ id: 'l5-3-num', content: '#3', y: 350, fontSize: 72 }),
        textEl({ id: 'l5-3-item', content: 'Item 3 title', y: 500, fontSize: 36 }),
      ]),
      scene('l5-4', 4, solidCharcoal, [
        accentTextEl({ id: 'l5-4-num', content: '#4', y: 350, fontSize: 72 }),
        textEl({ id: 'l5-4-item', content: 'Item 4 title', y: 500, fontSize: 36 }),
      ]),
      scene('l5-5', 5, solidDark, [
        accentTextEl({ id: 'l5-5-num', content: '#5', y: 350, fontSize: 72 }),
        textEl({ id: 'l5-5-item', content: 'Item 5 title', y: 500, fontSize: 36 }),
      ]),
      scene('l5-6', 6, gradientGold, [
        textEl({ id: 'l5-6-outro', content: 'Follow for more!', y: 420, color: '#C9A84C', fontSize: 48 }),
      ], 90),
    ],
  },
];
