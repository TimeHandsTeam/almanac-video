export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5';

export interface AspectRatioConfig {
  width: number;
  height: number;
  label: string;
  platforms: string[];
}

export const ASPECT_RATIOS: Record<AspectRatio, AspectRatioConfig> = {
  '16:9': { width: 1920, height: 1080, label: 'Landscape', platforms: ['youtube'] },
  '9:16': { width: 1080, height: 1920, label: 'Portrait', platforms: ['tiktok', 'instagram-reel'] },
  '1:1': { width: 1080, height: 1080, label: 'Square', platforms: ['instagram-post', 'facebook'] },
  '4:5': { width: 1080, height: 1350, label: 'Portrait (4:5)', platforms: ['instagram-post'] },
};

export interface Project {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  template_id: string | null;
  aspect_ratio: AspectRatio;
  fps: number;
  status: 'draft' | 'generating' | 'ready' | 'rendering' | 'published';
  thumbnail_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface VideoData {
  id: string;
  project_id: string;
  version: number;
  scenes: Scene[];
  audio_tracks: AudioTrack[];
  global_settings: GlobalSettings;
}

export interface GlobalSettings {
  backgroundColor: string;
  fontFamily: string;
  primaryColor: string;
  transitionDefault: TransitionType;
  transitionDurationFrames: number;
}

export interface Scene {
  id: string;
  order: number;
  durationFrames: number;
  background: SceneBackground;
  elements: SceneElement[];
  transition: Transition | null;
  notes: string | null;
}

export type SceneBackground =
  | { type: 'color'; color: string }
  | { type: 'image'; src: string; fit: 'cover' | 'contain' }
  | { type: 'video'; src: string; startFrom: number; fit: 'cover' | 'contain' }
  | { type: 'gradient'; colors: string[]; direction: number };

export type SceneElement = TextElement | ImageElement | ShapeElement | CaptionElement;

export interface BaseElement {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  startFrame: number;
  durationFrames: number;
  animation: Animation | null;
}

export interface TextElement extends BaseElement {
  type: 'text';
  content: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: number;
  color: string;
  backgroundColor: string | null;
  textAlign: 'left' | 'center' | 'right';
  lineHeight: number;
  letterSpacing: number;
}

export interface ImageElement extends BaseElement {
  type: 'image';
  src: string;
  fit: 'cover' | 'contain' | 'fill';
  borderRadius: number;
}

export interface ShapeElement extends BaseElement {
  type: 'shape';
  shapeType: 'rectangle' | 'circle' | 'line';
  fill: string;
  strokeColor: string;
  strokeWidth: number;
  borderRadius: number;
}

export interface CaptionElement extends BaseElement {
  type: 'caption';
  words: CaptionWord[];
  style: 'default' | 'karaoke' | 'bounce' | 'typewriter';
  fontSize: number;
  fontFamily: string;
  color: string;
  highlightColor: string;
  backgroundColor: string | null;
}

export interface CaptionWord {
  text: string;
  startFrame: number;
  endFrame: number;
}

export type TransitionType = 'none' | 'crossfade' | 'slide-left' | 'slide-right' | 'slide-up' | 'slide-down' | 'wipe' | 'zoom' | 'blur';

export interface Transition {
  type: TransitionType;
  durationFrames: number;
}

export interface Animation {
  entrance: AnimationEffect | null;
  exit: AnimationEffect | null;
}

export type AnimationEffectType = 'fade' | 'slide-up' | 'slide-down' | 'slide-left' | 'slide-right' | 'scale' | 'bounce' | 'typewriter';

export interface AnimationEffect {
  type: AnimationEffectType;
  durationFrames: number;
  easing: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'spring';
}

export interface AudioTrack {
  id: string;
  type: 'voiceover' | 'music' | 'sfx';
  label: string;
  src: string;
  startFrame: number;
  durationFrames: number;
  volume: number;
  fadeIn: number;
  fadeOut: number;
  trimStart: number;
  trimEnd: number;
}

export interface Template {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: 'social' | 'marketing' | 'education' | 'entertainment';
  aspectRatio: AspectRatio;
  thumbnailUrl: string;
  defaultScenes: Scene[];
  defaultAudioTracks: AudioTrack[];
  promptHint: string;
  tags: string[];
}
