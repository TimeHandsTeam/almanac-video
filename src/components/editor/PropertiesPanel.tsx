'use client';

import { useState } from 'react';
import { useEditorStore } from '@/stores/editor-store';
import type {
  Scene,
  SceneElement,
  SceneBackground,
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

type BackgroundMode = 'color' | 'gradient' | 'ai-image' | 'ai-video' | 'stock-photo' | 'stock-video';

interface StockResultItem {
  id: string;
  url: string;
  thumbnailUrl: string;
  source: string;
  photographer: string;
  type: string;
}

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
const buttonClass = 'rounded bg-[#C9A84C] px-3 py-1 text-xs font-medium text-black hover:bg-[#b8983f] disabled:opacity-50 disabled:cursor-not-allowed';

function BackgroundSection({ scene }: { scene: Scene }) {
  const updateScene = useEditorStore((s) => s.updateScene);

  // Determine current mode from scene background
  const getCurrentMode = (): BackgroundMode => {
    if (scene.background.type === 'gradient') return 'gradient';
    if (scene.background.type === 'image') return 'ai-image';
    if (scene.background.type === 'video') return 'ai-video';
    return 'color';
  };

  const [mode, setMode] = useState<BackgroundMode>(getCurrentMode);
  const [prompt, setPrompt] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stockResults, setStockResults] = useState<StockResultItem[]>([]);

  const bgColor = scene.background.type === 'color' ? scene.background.color : '#000000';

  const gradientColors =
    scene.background.type === 'gradient' ? scene.background.colors : ['#000000', '#333333'];
  const gradientDirection =
    scene.background.type === 'gradient' ? scene.background.direction : 180;

  const handleGenerateImage = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Generation failed');
      updateScene(scene.id, {
        background: { type: 'image', src: data.imageUrl, fit: 'cover' } as SceneBackground,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate image');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), durationSeconds: 5 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Generation failed');
      updateScene(scene.id, {
        background: { type: 'video', src: data.videoUrl, startFrom: 0, fit: 'cover' } as SceneBackground,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate video');
    } finally {
      setLoading(false);
    }
  };

  const handleStockSearch = async (type: 'photo' | 'video') => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError(null);
    setStockResults([]);
    try {
      const params = new URLSearchParams({ q: searchQuery.trim(), type });
      const res = await fetch(`/api/media/stock-search?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Search failed');
      setStockResults(data.results ?? []);
      if ((data.results ?? []).length === 0) {
        setError('No results found');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Stock search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectStock = (item: StockResultItem) => {
    if (item.type === 'video') {
      updateScene(scene.id, {
        background: { type: 'video', src: item.url, startFrom: 0, fit: 'cover' } as SceneBackground,
      });
    } else {
      updateScene(scene.id, {
        background: { type: 'image', src: item.url, fit: 'cover' } as SceneBackground,
      });
    }
    setStockResults([]);
  };

  return (
    <div>
      <SectionTitle>Background</SectionTitle>

      {/* Mode selector */}
      <div className="mb-3 grid grid-cols-3 gap-1">
        {(
          [
            ['color', 'Color'],
            ['gradient', 'Gradient'],
            ['ai-image', 'AI Image'],
            ['ai-video', 'AI Video'],
            ['stock-photo', 'Stock Photo'],
            ['stock-video', 'Stock Video'],
          ] as [BackgroundMode, string][]
        ).map(([m, label]) => (
          <button
            key={m}
            className={`rounded px-1 py-1 text-[10px] font-medium transition-colors ${
              mode === m
                ? 'bg-[#C9A84C] text-black'
                : 'bg-[#1A1A1A] text-neutral-400 hover:bg-[#2A2A2A]'
            }`}
            onClick={() => {
              setMode(m);
              setError(null);
              setStockResults([]);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Color mode */}
      {mode === 'color' && (
        <FieldRow label="Color">
          <input
            type="color"
            className="h-7 w-10 cursor-pointer rounded border border-[#2A2A2A] bg-transparent"
            value={bgColor}
            onChange={(e) =>
              updateScene(scene.id, { background: { type: 'color', color: e.target.value } })
            }
          />
        </FieldRow>
      )}

      {/* Gradient mode */}
      {mode === 'gradient' && (
        <>
          <FieldRow label="Color 1">
            <input
              type="color"
              className="h-7 w-10 cursor-pointer rounded border border-[#2A2A2A] bg-transparent"
              value={gradientColors[0]}
              onChange={(e) =>
                updateScene(scene.id, {
                  background: {
                    type: 'gradient',
                    colors: [e.target.value, gradientColors[1] ?? '#333333'],
                    direction: gradientDirection,
                  },
                })
              }
            />
          </FieldRow>
          <FieldRow label="Color 2">
            <input
              type="color"
              className="h-7 w-10 cursor-pointer rounded border border-[#2A2A2A] bg-transparent"
              value={gradientColors[1] ?? '#333333'}
              onChange={(e) =>
                updateScene(scene.id, {
                  background: {
                    type: 'gradient',
                    colors: [gradientColors[0], e.target.value],
                    direction: gradientDirection,
                  },
                })
              }
            />
          </FieldRow>
          <FieldRow label="Angle">
            <input
              type="range"
              className="w-full accent-[#C9A84C]"
              min={0}
              max={360}
              value={gradientDirection}
              onChange={(e) =>
                updateScene(scene.id, {
                  background: {
                    type: 'gradient',
                    colors: gradientColors,
                    direction: Number(e.target.value),
                  },
                })
              }
            />
            <span className="ml-1 text-[10px] text-neutral-500">{gradientDirection}deg</span>
          </FieldRow>
        </>
      )}

      {/* AI Image mode */}
      {mode === 'ai-image' && (
        <div className="space-y-2">
          <textarea
            className={inputClass + ' h-14 resize-none'}
            placeholder="Describe the image you want..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={loading}
          />
          <button
            className={buttonClass}
            onClick={handleGenerateImage}
            disabled={loading || !prompt.trim()}
          >
            {loading ? (
              <span className="flex items-center gap-1">
                <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-black border-t-transparent" />
                Generating...
              </span>
            ) : (
              'Generate Image'
            )}
          </button>
        </div>
      )}

      {/* AI Video mode */}
      {mode === 'ai-video' && (
        <div className="space-y-2">
          <textarea
            className={inputClass + ' h-14 resize-none'}
            placeholder="Describe the video clip you want..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={loading}
          />
          <button
            className={buttonClass}
            onClick={handleGenerateVideo}
            disabled={loading || !prompt.trim()}
          >
            {loading ? (
              <span className="flex items-center gap-1">
                <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-black border-t-transparent" />
                Generating...
              </span>
            ) : (
              'Generate Video'
            )}
          </button>
          {loading && (
            <p className="text-[10px] text-neutral-500">This may take 1-2 minutes...</p>
          )}
        </div>
      )}

      {/* Stock Photo mode */}
      {mode === 'stock-photo' && (
        <div className="space-y-2">
          <div className="flex gap-1">
            <input
              type="text"
              className={inputClass}
              placeholder="Search stock photos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStockSearch('photo')}
              disabled={loading}
            />
            <button
              className={buttonClass}
              onClick={() => handleStockSearch('photo')}
              disabled={loading || !searchQuery.trim()}
            >
              {loading ? '...' : 'Search'}
            </button>
          </div>
          {stockResults.length > 0 && (
            <div className="grid grid-cols-2 gap-1">
              {stockResults.map((item) => (
                <button
                  key={item.id}
                  className="group relative overflow-hidden rounded border border-[#2A2A2A] hover:border-[#C9A84C]"
                  onClick={() => handleSelectStock(item)}
                >
                  <img
                    src={item.thumbnailUrl}
                    alt={item.photographer}
                    className="h-16 w-full object-cover"
                  />
                  <span className="absolute bottom-0 left-0 right-0 bg-black/70 px-1 py-0.5 text-[8px] text-neutral-300 opacity-0 group-hover:opacity-100">
                    {item.photographer} ({item.source})
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Stock Video mode */}
      {mode === 'stock-video' && (
        <div className="space-y-2">
          <div className="flex gap-1">
            <input
              type="text"
              className={inputClass}
              placeholder="Search stock videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStockSearch('video')}
              disabled={loading}
            />
            <button
              className={buttonClass}
              onClick={() => handleStockSearch('video')}
              disabled={loading || !searchQuery.trim()}
            >
              {loading ? '...' : 'Search'}
            </button>
          </div>
          {stockResults.length > 0 && (
            <div className="grid grid-cols-2 gap-1">
              {stockResults.map((item) => (
                <button
                  key={item.id}
                  className="group relative overflow-hidden rounded border border-[#2A2A2A] hover:border-[#C9A84C]"
                  onClick={() => handleSelectStock(item)}
                >
                  <img
                    src={item.thumbnailUrl}
                    alt={item.photographer}
                    className="h-16 w-full object-cover"
                  />
                  <span className="absolute bottom-0 left-0 right-0 bg-black/70 px-1 py-0.5 text-[8px] text-neutral-300 opacity-0 group-hover:opacity-100">
                    {item.photographer} ({item.source})
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Error display */}
      {error && (
        <p className="mt-1 text-[10px] text-red-400">{error}</p>
      )}
    </div>
  );
}

function SceneProperties({ scene }: { scene: Scene }) {
  const updateScene = useEditorStore((s) => s.updateScene);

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

      <BackgroundSection scene={scene} />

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
