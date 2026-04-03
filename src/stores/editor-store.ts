import { create } from 'zustand';
import type { EditorState } from '@/types/editor';
import type { VideoData, Scene, SceneElement, AudioTrack } from '@/types/project';

const emptyVideoData: VideoData = {
  id: '',
  project_id: '',
  version: 1,
  scenes: [],
  audio_tracks: [],
  global_settings: {
    backgroundColor: '#000000',
    fontFamily: 'Inter',
    primaryColor: '#C9A84C',
    transitionDefault: 'none',
    transitionDurationFrames: 15,
  },
};

export const useEditorStore = create<EditorState>()((set, get) => ({
  videoData: emptyVideoData,
  isDirty: false,
  isPlaying: false,
  currentFrame: 0,
  selectedSceneId: null,
  selectedElementId: null,
  selectedTrackId: null,
  zoom: 1,
  scrollX: 0,
  snapEnabled: true,
  activePanel: 'scenes',
  history: [],
  historyIndex: -1,

  pushHistory: () => {
    const state = get();
    const newHistory = state.history.slice(0, state.historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(state.videoData)));
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  setVideoData: (data: VideoData) => set({ videoData: data, isDirty: false }),

  setPlaying: (playing: boolean) => set({ isPlaying: playing }),

  setCurrentFrame: (frame: number) => set({ currentFrame: frame }),

  selectScene: (id: string | null) => set({ selectedSceneId: id, selectedElementId: null }),

  selectElement: (id: string | null) => set({ selectedElementId: id }),

  updateScene: (sceneId: string, patch: Partial<Scene>) => {
    get().pushHistory();
    set((state) => ({
      isDirty: true,
      videoData: {
        ...state.videoData,
        scenes: state.videoData.scenes.map((s) =>
          s.id === sceneId ? { ...s, ...patch } : s
        ),
      },
    }));
  },

  addScene: (scene: Scene, afterSceneId?: string) => {
    get().pushHistory();
    set((state) => {
      const scenes = [...state.videoData.scenes];
      if (afterSceneId) {
        const idx = scenes.findIndex((s) => s.id === afterSceneId);
        scenes.splice(idx + 1, 0, scene);
      } else {
        scenes.push(scene);
      }
      // Reorder
      const reordered = scenes.map((s, i) => ({ ...s, order: i }));
      return {
        isDirty: true,
        videoData: { ...state.videoData, scenes: reordered },
      };
    });
  },

  removeScene: (sceneId: string) => {
    get().pushHistory();
    set((state) => {
      const scenes = state.videoData.scenes
        .filter((s) => s.id !== sceneId)
        .map((s, i) => ({ ...s, order: i }));
      return {
        isDirty: true,
        videoData: { ...state.videoData, scenes },
        selectedSceneId:
          state.selectedSceneId === sceneId ? null : state.selectedSceneId,
      };
    });
  },

  reorderScenes: (sceneIds: string[]) => {
    get().pushHistory();
    set((state) => {
      const sceneMap = new Map(state.videoData.scenes.map((s) => [s.id, s]));
      const reordered = sceneIds
        .map((id, i) => {
          const scene = sceneMap.get(id);
          return scene ? { ...scene, order: i } : null;
        })
        .filter((s): s is Scene => s !== null);
      return {
        isDirty: true,
        videoData: { ...state.videoData, scenes: reordered },
      };
    });
  },

  updateElement: (sceneId: string, elementId: string, patch: Partial<SceneElement>) => {
    get().pushHistory();
    set((state) => ({
      isDirty: true,
      videoData: {
        ...state.videoData,
        scenes: state.videoData.scenes.map((s) =>
          s.id === sceneId
            ? {
                ...s,
                elements: s.elements.map((el) =>
                  el.id === elementId ? { ...el, ...patch } as SceneElement : el
                ),
              }
            : s
        ),
      },
    }));
  },

  addElement: (sceneId: string, element: SceneElement) => {
    get().pushHistory();
    set((state) => ({
      isDirty: true,
      videoData: {
        ...state.videoData,
        scenes: state.videoData.scenes.map((s) =>
          s.id === sceneId ? { ...s, elements: [...s.elements, element] } : s
        ),
      },
    }));
  },

  removeElement: (sceneId: string, elementId: string) => {
    get().pushHistory();
    set((state) => ({
      isDirty: true,
      videoData: {
        ...state.videoData,
        scenes: state.videoData.scenes.map((s) =>
          s.id === sceneId
            ? { ...s, elements: s.elements.filter((el) => el.id !== elementId) }
            : s
        ),
      },
      selectedElementId:
        state.selectedElementId === elementId ? null : state.selectedElementId,
    }));
  },

  updateAudioTrack: (trackId: string, patch: Partial<AudioTrack>) => {
    get().pushHistory();
    set((state) => ({
      isDirty: true,
      videoData: {
        ...state.videoData,
        audio_tracks: state.videoData.audio_tracks.map((t) =>
          t.id === trackId ? { ...t, ...patch } : t
        ),
      },
    }));
  },

  addAudioTrack: (track: AudioTrack) => {
    get().pushHistory();
    set((state) => ({
      isDirty: true,
      videoData: {
        ...state.videoData,
        audio_tracks: [...state.videoData.audio_tracks, track],
      },
    }));
  },

  removeAudioTrack: (trackId: string) => {
    get().pushHistory();
    set((state) => ({
      isDirty: true,
      videoData: {
        ...state.videoData,
        audio_tracks: state.videoData.audio_tracks.filter((t) => t.id !== trackId),
      },
      selectedTrackId:
        state.selectedTrackId === trackId ? null : state.selectedTrackId,
    }));
  },

  selectTrack: (id: string | null) => set({ selectedTrackId: id }),

  setZoom: (zoom: number) => set({ zoom }),

  setSnapEnabled: (enabled: boolean) => set({ snapEnabled: enabled }),

  setActivePanel: (panel: EditorState['activePanel']) => set({ activePanel: panel }),

  undo: () => {
    const state = get();
    if (state.historyIndex < 0) return;
    const previous = state.history[state.historyIndex];
    set({
      videoData: JSON.parse(JSON.stringify(previous)),
      historyIndex: state.historyIndex - 1,
      isDirty: true,
    });
  },

  redo: () => {
    const state = get();
    if (state.historyIndex >= state.history.length - 1) return;
    const next = state.history[state.historyIndex + 2];
    if (!next) return;
    set({
      videoData: JSON.parse(JSON.stringify(next)),
      historyIndex: state.historyIndex + 1,
      isDirty: true,
    });
  },
}));

/** Computed: total frames across all scenes */
export function getTotalFrames(videoData: VideoData): number {
  return videoData.scenes.reduce((sum, s) => sum + s.durationFrames, 0);
}
