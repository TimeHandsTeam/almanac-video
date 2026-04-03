'use client';

import { useEditorStore } from '@/stores/editor-store';
import type {
  Scene,
  SceneElement,
  TextElement,
  AudioTrack,
  TransitionType,
  AnimationEffectType,
} from '@/types/project';

const TRANSITION_TYPES: TransitionType[] = [
  'none', 'crossfade', 'slide-left', 'slide-right', 'slide-up', 'slide-down', 'wipe', 'zoom', 'blur',
];

const ANIMATION_TYPES: AnimationEffectType[] = [
  'fade', 'slide-up', 'slide-down', 'slide-left', 'slide-right', 'scale', 'bounce', 'typewriter',
];

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">{children}</h3>;
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <label className="w-20 shrink-0 text-[11px] text-neutral-400">{label}</label>
      <div className="flex-1">{children}</div>
    </div>
  );
}

const inputClass = 'w-full rounded bg-[#1A1A1A] border border-[#2A2A2A] px-2 py-1 text-xs text-white outline-none focus:border-[#C9A84C]';
const selectClass = inputClass;

function SceneProperties({ scene }: { scene: Scene }) {
  const updateScene = useEditorStore((s) => s.updateScene);

  const bgColor = scene.background.type === 'color' ? scene.background.color : '#000000';
  const transitionType = scene.transition?.type ?? 'none';

  return (
    <div>
      <SectionTitle>Scene Properties</SectionTitle>

      <FieldRow label="Duration (f)">
        <input
          type="number"
          className={inputClass}
          value={scene.durationFrames}
          min={1}
          onChange={(e) => updateScene(scene.id, { durationFrames: Number(e.target.value) || 1 })}
        />
      </FieldRow>

      <FieldRow label="Background">
        <input
          type="color"
          className="h-7 w-10 cursor-pointer rounded border border-[#2A2A2A] bg-transparent"
          value={bgColor}
          onChange={(e) =>
            updateScene(scene.id, { background: { type: 'color', color: e.target.value } })
          }
        />
      </FieldRow>

      <FieldRow label="Transition">
        <select
          className={selectClass}
          value={transitionType}
          onChange={(e) => {
            const type = e.target.value as TransitionType;
            updateScene(scene.id, {
              transition: type === 'none' ? null : { type, durationFrames: 15 },
            });
          }}
        >
          {TRANSITION_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </FieldRow>
    </div>
  );
}

function TextElementProperties({ sceneId, element }: { sceneId: string; element: TextElement }) {
  const updateElement = useEditorStore((s) => s.updateElement);

  const update = (patch: Partial<TextElement>) => updateElement(sceneId, element.id, patch);

  return (
    <div>
      <SectionTitle>Text Properties</SectionTitle>

      <FieldRow label="Content">
        <textarea
          className={inputClass + ' h-16 resize-none'}
          value={element.content}
          onChange={(e) => update({ content: e.target.value })}
        />
      </FieldRow>

      <FieldRow label="Font Size">
        <input
          type="range"
          className="w-full accent-[#C9A84C]"
          min={8}
          max={200}
          value={element.fontSize}
          onChange={(e) => update({ fontSize: Number(e.target.value) })}
        />
        <span className="text-[10px] text-neutral-500 ml-1">{element.fontSize}px</span>
      </FieldRow>

      <FieldRow label="Color">
        <input
          type="color"
          className="h-7 w-10 cursor-pointer rounded border border-[#2A2A2A] bg-transparent"
          value={element.color}
          onChange={(e) => update({ color: e.target.value })}
        />
      </FieldRow>

      <FieldRow label="Weight">
        <select
          className={selectClass}
          value={element.fontWeight}
          onChange={(e) => update({ fontWeight: Number(e.target.value) })}
        >
          {[100, 200, 300, 400, 500, 600, 700, 800, 900].map((w) => (
            <option key={w} value={w}>{w}</option>
          ))}
        </select>
      </FieldRow>

      <FieldRow label="Align">
        <select
          className={selectClass}
          value={element.textAlign}
          onChange={(e) => update({ textAlign: e.target.value as TextElement['textAlign'] })}
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
      </FieldRow>

      <FieldRow label="Entrance">
        <select
          className={selectClass}
          value={element.animation?.entrance?.type ?? 'none'}
          onChange={(e) => {
            const type = e.target.value;
            if (type === 'none') {
              update({ animation: { entrance: null, exit: element.animation?.exit ?? null } });
            } else {
              update({
                animation: {
                  entrance: { type: type as AnimationEffectType, durationFrames: 15, easing: 'ease-out' },
                  exit: element.animation?.exit ?? null,
                },
              });
            }
          }}
        >
          <option value="none">None</option>
          {ANIMATION_TYPES.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
      </FieldRow>

      <FieldRow label="Exit">
        <select
          className={selectClass}
          value={element.animation?.exit?.type ?? 'none'}
          onChange={(e) => {
            const type = e.target.value;
            if (type === 'none') {
              update({ animation: { entrance: element.animation?.entrance ?? null, exit: null } });
            } else {
              update({
                animation: {
                  entrance: element.animation?.entrance ?? null,
                  exit: { type: type as AnimationEffectType, durationFrames: 15, easing: 'ease-in' },
                },
              });
            }
          }}
        >
          <option value="none">None</option>
          {ANIMATION_TYPES.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
      </FieldRow>
    </div>
  );
}

function AudioTrackProperties({ track }: { track: AudioTrack }) {
  const updateAudioTrack = useEditorStore((s) => s.updateAudioTrack);

  const update = (patch: Partial<AudioTrack>) => updateAudioTrack(track.id, patch);

  return (
    <div>
      <SectionTitle>Audio Track</SectionTitle>

      <FieldRow label="Label">
        <input
          type="text"
          className={inputClass}
          value={track.label}
          onChange={(e) => update({ label: e.target.value })}
        />
      </FieldRow>

      <FieldRow label="Volume">
        <input
          type="range"
          className="w-full accent-[#C9A84C]"
          min={0}
          max={1}
          step={0.01}
          value={track.volume}
          onChange={(e) => update({ volume: Number(e.target.value) })}
        />
        <span className="text-[10px] text-neutral-500 ml-1">{Math.round(track.volume * 100)}%</span>
      </FieldRow>

      <FieldRow label="Fade In (f)">
        <input
          type="number"
          className={inputClass}
          value={track.fadeIn}
          min={0}
          onChange={(e) => update({ fadeIn: Number(e.target.value) })}
        />
      </FieldRow>

      <FieldRow label="Fade Out (f)">
        <input
          type="number"
          className={inputClass}
          value={track.fadeOut}
          min={0}
          onChange={(e) => update({ fadeOut: Number(e.target.value) })}
        />
      </FieldRow>

      <FieldRow label="Trim Start">
        <input
          type="number"
          className={inputClass}
          value={track.trimStart}
          min={0}
          onChange={(e) => update({ trimStart: Number(e.target.value) })}
        />
      </FieldRow>

      <FieldRow label="Trim End">
        <input
          type="number"
          className={inputClass}
          value={track.trimEnd}
          min={0}
          onChange={(e) => update({ trimEnd: Number(e.target.value) })}
        />
      </FieldRow>
    </div>
  );
}

export function PropertiesPanel() {
  const videoData = useEditorStore((s) => s.videoData);
  const selectedSceneId = useEditorStore((s) => s.selectedSceneId);
  const selectedElementId = useEditorStore((s) => s.selectedElementId);
  const selectedTrackId = useEditorStore((s) => s.selectedTrackId);

  // Find selected items
  const selectedScene = videoData.scenes.find((s) => s.id === selectedSceneId) ?? null;
  const selectedElement = selectedScene?.elements.find((e) => e.id === selectedElementId) ?? null;
  const selectedTrack = videoData.audio_tracks.find((t) => t.id === selectedTrackId) ?? null;

  // Priority: element > track > scene
  let content: React.ReactNode;

  if (selectedElement && selectedScene) {
    if (selectedElement.type === 'text') {
      content = <TextElementProperties sceneId={selectedScene.id} element={selectedElement} />;
    } else {
      content = (
        <div className="text-xs text-neutral-500">
          Properties for {selectedElement.type} elements coming soon.
        </div>
      );
    }
  } else if (selectedTrack) {
    content = <AudioTrackProperties track={selectedTrack} />;
  } else if (selectedScene) {
    content = <SceneProperties scene={selectedScene} />;
  } else {
    content = (
      <div className="flex h-full items-center justify-center text-sm text-neutral-500">
        Select an element to edit its properties
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#111111] p-3">
      <h2 className="mb-3 text-xs font-semibold text-neutral-300">Properties</h2>
      {content}
    </div>
  );
}
