'use client';

import { useEditorStore } from '@/stores/editor-store';
import type { Scene } from '@/types/project';

function backgroundLabel(scene: Scene): string {
  switch (scene.background.type) {
    case 'color':
      return `Color ${scene.background.color}`;
    case 'gradient':
      return 'Gradient';
    case 'image':
      return 'Image';
    case 'video':
      return 'Video';
    default:
      return 'Unknown';
  }
}

function backgroundPreviewColor(scene: Scene): string {
  switch (scene.background.type) {
    case 'color':
      return scene.background.color;
    case 'gradient':
      return scene.background.colors[0] ?? '#333';
    default:
      return '#333';
  }
}

export function SceneList() {
  const scenes = useEditorStore((s) =>
    [...s.videoData.scenes].sort((a, b) => a.order - b.order)
  );
  const selectedSceneId = useEditorStore((s) => s.selectedSceneId);
  const selectScene = useEditorStore((s) => s.selectScene);
  const addScene = useEditorStore((s) => s.addScene);
  const removeScene = useEditorStore((s) => s.removeScene);

  const handleAdd = () => {
    const newScene: Scene = {
      id: `scene-${Date.now()}`,
      order: scenes.length,
      durationFrames: 90,
      background: { type: 'color', color: '#1a1a2e' },
      elements: [],
      transition: null,
      notes: null,
    };
    addScene(newScene);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#2A2A2A] px-3 py-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
          Scenes
        </span>
        <span className="text-xs text-neutral-500">{scenes.length}</span>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {scenes.map((scene, index) => (
          <button
            key={scene.id}
            onClick={() => selectScene(scene.id)}
            className={`group flex w-full items-center gap-2 rounded px-2 py-2 text-left transition-colors ${
              selectedSceneId === scene.id
                ? 'bg-[#2A2A2A] ring-1 ring-[#C9A84C]'
                : 'hover:bg-[#1A1A1A]'
            }`}
          >
            {/* Color swatch */}
            <div
              className="h-8 w-12 shrink-0 rounded"
              style={{ backgroundColor: backgroundPreviewColor(scene) }}
            />

            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-white">
                Scene {index + 1}
              </div>
              <div className="truncate text-[10px] text-neutral-500">
                {backgroundLabel(scene)} &middot; {Math.round(scene.durationFrames / 30 * 10) / 10}s
              </div>
            </div>

            {/* Delete button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeScene(scene.id);
              }}
              className="opacity-0 group-hover:opacity-100 text-neutral-500 hover:text-red-400 transition-opacity text-xs px-1"
              aria-label={`Delete scene ${index + 1}`}
            >
              &times;
            </button>
          </button>
        ))}
      </div>

      {/* Add scene button */}
      <div className="border-t border-[#2A2A2A] p-2">
        <button
          onClick={handleAdd}
          className="w-full rounded bg-[#1A1A1A] py-2 text-xs font-medium text-neutral-300 hover:bg-[#2A2A2A] hover:text-white transition-colors"
        >
          + Add Scene
        </button>
      </div>
    </div>
  );
}
