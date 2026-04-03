import { z } from 'zod';
import type { Scene } from '@/types/project';

const animationEffectSchema = z.object({
  type: z.enum(['fade', 'slide-up', 'slide-down', 'slide-left', 'slide-right', 'scale', 'bounce', 'typewriter']),
  durationFrames: z.number().positive(),
  easing: z.enum(['linear', 'ease-in', 'ease-out', 'ease-in-out', 'spring']),
});

const animationSchema = z.object({
  entrance: animationEffectSchema.nullable(),
  exit: animationEffectSchema.nullable(),
}).nullable();

const baseElementFields = {
  id: z.string(),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  rotation: z.number(),
  opacity: z.number().min(0).max(1),
  startFrame: z.number().min(0),
  durationFrames: z.number().positive(),
  animation: animationSchema,
};

const textElementSchema = z.object({
  ...baseElementFields,
  type: z.literal('text'),
  content: z.string(),
  fontSize: z.number().positive(),
  fontFamily: z.string(),
  fontWeight: z.number(),
  color: z.string(),
  backgroundColor: z.string().nullable(),
  textAlign: z.enum(['left', 'center', 'right']),
  lineHeight: z.number().positive(),
  letterSpacing: z.number(),
});

const imageElementSchema = z.object({
  ...baseElementFields,
  type: z.literal('image'),
  src: z.string(),
  fit: z.enum(['cover', 'contain', 'fill']),
  borderRadius: z.number().min(0),
});

const shapeElementSchema = z.object({
  ...baseElementFields,
  type: z.literal('shape'),
  shapeType: z.enum(['rectangle', 'circle', 'line']),
  fill: z.string(),
  strokeColor: z.string(),
  strokeWidth: z.number().min(0),
  borderRadius: z.number().min(0),
});

const captionWordSchema = z.object({
  text: z.string(),
  startFrame: z.number().min(0),
  endFrame: z.number().min(0),
});

const captionElementSchema = z.object({
  ...baseElementFields,
  type: z.literal('caption'),
  words: z.array(captionWordSchema),
  style: z.enum(['default', 'karaoke', 'bounce', 'typewriter']),
  fontSize: z.number().positive(),
  fontFamily: z.string(),
  color: z.string(),
  highlightColor: z.string(),
  backgroundColor: z.string().nullable(),
});

const sceneElementSchema = z.discriminatedUnion('type', [
  textElementSchema,
  imageElementSchema,
  shapeElementSchema,
  captionElementSchema,
]);

const colorBackgroundSchema = z.object({
  type: z.literal('color'),
  color: z.string(),
});

const imageBackgroundSchema = z.object({
  type: z.literal('image'),
  src: z.string(),
  fit: z.enum(['cover', 'contain']),
});

const videoBackgroundSchema = z.object({
  type: z.literal('video'),
  src: z.string(),
  startFrom: z.number(),
  fit: z.enum(['cover', 'contain']),
});

const gradientBackgroundSchema = z.object({
  type: z.literal('gradient'),
  colors: z.array(z.string()).min(2),
  direction: z.number(),
});

const sceneBackgroundSchema = z.discriminatedUnion('type', [
  colorBackgroundSchema,
  imageBackgroundSchema,
  videoBackgroundSchema,
  gradientBackgroundSchema,
]);

const transitionSchema = z.object({
  type: z.enum(['none', 'crossfade', 'slide-left', 'slide-right', 'slide-up', 'slide-down', 'wipe', 'zoom', 'blur']),
  durationFrames: z.number().positive(),
}).nullable();

const sceneSchema = z.object({
  id: z.string(),
  order: z.number().positive(),
  durationFrames: z.number().positive(),
  background: sceneBackgroundSchema,
  elements: z.array(sceneElementSchema),
  transition: transitionSchema,
  notes: z.string().nullable(),
});

const scenesArraySchema = z.array(sceneSchema);

export function validateScenes(data: unknown): Scene[] {
  return scenesArraySchema.parse(data) as Scene[];
}
