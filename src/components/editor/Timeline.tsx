'use client';

import { useMemo, useRef, useCallback } from 'react';
import { DndContext, type DragEndEvent } from '@dnd-kit/core';
import { useEditorStore, getTotalFrames } from '@/stores/editor-store';
import { TimelineRuler } from './TimelineRuler';
import { TimelineTrack } from './TimelineTrack';
import { TimelinePlayhead } from './TimelinePlayhead';
import { TimelineControls } from './TimelineControls';
import type { ClipData } from './TimelineClip';
import type { Scene, SceneElement, AudioTrack, TextElement } from '@/types/project';

const FPS = 30;
const DEFAULT_PPF = 2;

export function Timeline() {
  const videoData = useEditorStore((s) => s.videoData);
  const selectedSceneId = useEditorStore((s) => s.selectedSceneId);
  const selectedElementId = useEditorStore((s) => s.selectedElementId);
  const selectedTrackId = useEditorStore((s) => s.selectedTrackId);
  const zoom = useEditorStore((s) => s.zoom);
  const selectScene = useEditorStore((s) => s.selectScene);
  const selectElement = useEditorStore((s) => s.selectElement);
  const selectTrack = useEditorStore((s) => s.selectTrack);
  const updateScene = useEditorStore((s) => s.updateScene);
  const updateElement = useEditorStore((s) => s.updateElement);
  const updateAudioTrack = useEditorStore((s) => s.updateAudioTrack);
  const setZoom = useEditorStore((s) => s.setZoom);

  const scrollRef = useRef<HTMLDivElement>(null);

  const pixelsPerFrame = zoom * DEFAULT_PPF;
  const totalFrames = getTotalFrames(videoData);

  // Build video clips (one per scene, laid out sequentially)
  const videoClips = useMemo<ClipData[]>(() => {
    let offset = 0;
    return videoData.scenes.map((scene) => {
      const clip: ClipData = {
        id: scene.id,
        label: `Scene ${scene.order + 1}`,
        startFrame: offset,
        durationFrames: scene.durationFrames,
      };
      offset += scene.durationFrames;
      return clip;
    });
  }, [videoData.scenes]);

  // Build text clips (text elements across all scenes)
  const textClips = useMemo<ClipData[]>(() => {
    let offset = 0;
    const clips: ClipData[] = [];
    for (const scene of videoData.scenes) {
      for (const el of scene.elements) {
        if (el.type === 'text' || el.type === 'caption') {
          clips.push({
            id: el.id,
            label: el.type === 'text' ? (el as TextElement).content.slice(0, 20) : 'Caption',
            startFrame: offset + el.startFrame,
            durationFrames: el.durationFrames,
            sceneId: scene.id,
          });
        }
      }
      offset += scene.durationFrames;
    }
    return clips;
  }, [videoData.scenes]);

  // Build audio clips
  const voiceoverClips = useMemo<ClipData[]>(
    () =>
      videoData.audio_tracks
        .filter((t) => t.type === 'voiceover')
        .map((t) => ({
          id: t.id,
          label: t.label,
          startFrame: t.startFrame,
          durationFrames: t.durationFrames,
        })),
    [videoData.audio_tracks],
  );

  const musicClips = useMemo<ClipData[]>(
    () =>
      videoData.audio_tracks
        .filter((t) => t.type === 'music')
        .map((t) => ({
          id: t.id,
          label: t.label,
          startFrame: t.startFrame,
          durationFrames: t.durationFrames,
        })),
    [videoData.audio_tracks],
  );

  // Selection helpers
  const selectedClipId = selectedSceneId ?? selectedElementId ?? selectedTrackId;

  const handleSelectClip = useCallback(
    (id: string) => {
      // Check which type this clip belongs to
      const scene = videoData.scenes.find((s) => s.id === id);
      if (scene) {
        selectScene(id);
        return;
      }
      for (const s of videoData.scenes) {
        const el = s.elements.find((e) => e.id === id);
        if (el) {
          selectScene(s.id);
          selectElement(id);
          return;
        }
      }
      const track = videoData.audio_tracks.find((t) => t.id === id);
      if (track) {
        selectTrack(id);
        return;
      }
    },
    [videoData, selectScene, selectElement, selectTrack],
  );

  // Resize handlers
  const handleResizeVideoClip = useCallback(
    (id: string, edge: 'left' | 'right', deltaFrames: number) => {
      const scene = videoData.scenes.find((s) => s.id === id);
      if (!scene) return;
      if (edge === 'right') {
        const newDuration = Math.max(FPS, scene.durationFrames + deltaFrames);
        updateScene(id, { durationFrames: newDuration });
      }
    },
    [videoData.scenes, updateScene],
  );

  const handleResizeTextClip = useCallback(
    (id: string, edge: 'left' | 'right', deltaFrames: number) => {
      for (const scene of videoData.scenes) {
        const el = scene.elements.find((e) => e.id === id);
        if (el) {
          if (edge === 'right') {
            const newDuration = Math.max(1, el.durationFrames + deltaFrames);
            updateElement(scene.id, id, { durationFrames: newDuration });
          } else {
            const newStart = Math.max(0, el.startFrame + deltaFrames);
            const newDuration = el.durationFrames - deltaFrames;
            if (newDuration >= 1) {
              updateElement(scene.id, id, { startFrame: newStart, durationFrames: newDuration });
            }
          }
          return;
        }
      }
    },
    [videoData.scenes, updateElement],
  );

  const handleResizeAudioClip = useCallback(
    (id: string, edge: 'left' | 'right', deltaFrames: number) => {
      const track = videoData.audio_tracks.find((t) => t.id === id);
      if (!track) return;
      if (edge === 'right') {
        const newDuration = Math.max(1, track.durationFrames + deltaFrames);
        updateAudioTrack(id, { durationFrames: newDuration });
      } else {
        const newStart = Math.max(0, track.startFrame + deltaFrames);
        const newDuration = track.durationFrames - deltaFrames;
        if (newDuration >= 1) {
          updateAudioTrack(id, { startFrame: newStart, durationFrames: newDuration });
        }
      }
    },
    [videoData.audio_tracks, updateAudioTrack],
  );

  // Drag end
  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, delta } = event;
      if (!delta) return;
      const clipData = active.data.current?.clip as ClipData | undefined;
      if (!clipData) return;

      const deltaFrames = Math.round(delta.x / pixelsPerFrame);
      if (deltaFrames === 0) return;

      // Audio track?
      const audioTrack = videoData.audio_tracks.find((t) => t.id === clipData.id);
      if (audioTrack) {
        updateAudioTrack(clipData.id, {
          startFrame: Math.max(0, audioTrack.startFrame + deltaFrames),
        });
        return;
      }

      // Text/caption element?
      for (const scene of videoData.scenes) {
        const el = scene.elements.find((e) => e.id === clipData.id);
        if (el) {
          updateElement(scene.id, clipData.id, {
            startFrame: Math.max(0, el.startFrame + deltaFrames),
          });
          return;
        }
      }
    },
    [pixelsPerFrame, videoData, updateAudioTrack, updateElement],
  );

  const trackAreaHeight = 4 * 40 + 24; // 4 tracks * 40px + ruler

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="flex h-full flex-col bg-[#0D0D0D]">
        {/* Scrollable track area */}
        <div ref={scrollRef} className="flex-1 overflow-x-auto overflow-y-hidden relative">
          <div className="relative" style={{ minWidth: totalFrames * pixelsPerFrame + 200 }}>
            {/* Ruler */}
            <TimelineRuler pixelsPerFrame={pixelsPerFrame} totalFrames={totalFrames} />

            {/* Tracks */}
            <div className="relative">
              <TimelineTrack
                label="Video"
                color="#3B82F6"
                clips={videoClips}
                pixelsPerFrame={pixelsPerFrame}
                totalFrames={totalFrames}
                selectedClipId={selectedClipId}
                onSelectClip={handleSelectClip}
                onResizeClip={handleResizeVideoClip}
              />
              <TimelineTrack
                label="Text"
                color="#A855F7"
                clips={textClips}
                pixelsPerFrame={pixelsPerFrame}
                totalFrames={totalFrames}
                selectedClipId={selectedClipId}
                onSelectClip={handleSelectClip}
                onResizeClip={handleResizeTextClip}
              />
              <TimelineTrack
                label="Voiceover"
                color="#22C55E"
                clips={voiceoverClips}
                pixelsPerFrame={pixelsPerFrame}
                totalFrames={totalFrames}
                selectedClipId={selectedClipId}
                onSelectClip={handleSelectClip}
                onResizeClip={handleResizeAudioClip}
              />
              <TimelineTrack
                label="Music"
                color="#EAB308"
                clips={musicClips}
                pixelsPerFrame={pixelsPerFrame}
                totalFrames={totalFrames}
                selectedClipId={selectedClipId}
                onSelectClip={handleSelectClip}
                onResizeClip={handleResizeAudioClip}
              />
            </div>

            {/* Playhead */}
            <TimelinePlayhead
              pixelsPerFrame={pixelsPerFrame}
              totalFrames={totalFrames}
              containerHeight={trackAreaHeight}
            />
          </div>
        </div>

        {/* Controls */}
        <TimelineControls
          pixelsPerFrame={pixelsPerFrame}
          onZoomChange={(ppf) => setZoom(ppf / DEFAULT_PPF)}
        />
      </div>
    </DndContext>
  );
}
