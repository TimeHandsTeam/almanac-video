import { VideoData, Scene, SceneElement, AudioTrack } from './project';

export interface EditorState {
  videoData: VideoData;
  isDirty: boolean;
  isPlaying: boolean;
  currentFrame: number;
  selectedSceneId: string | null;
  selectedElementId: string | null;
  selectedTrackId: string | null;
  zoom: number;
  scrollX: number;
  snapEnabled: boolean;
  activePanel: 'scenes' | 'media' | 'text' | 'audio' | 'ai';
  history: VideoData[];
  historyIndex: number;
  setVideoData: (data: VideoData) => void;
  setPlaying: (playing: boolean) => void;
  setCurrentFrame: (frame: number) => void;
  selectScene: (id: string | null) => void;
  selectElement: (id: string | null) => void;
  updateScene: (sceneId: string, patch: Partial<Scene>) => void;
  addScene: (scene: Scene, afterSceneId?: string) => void;
  removeScene: (sceneId: string) => void;
  reorderScenes: (sceneIds: string[]) => void;
  updateElement: (sceneId: string, elementId: string, patch: Partial<SceneElement>) => void;
  addElement: (sceneId: string, element: SceneElement) => void;
  removeElement: (sceneId: string, elementId: string) => void;
  updateAudioTrack: (trackId: string, patch: Partial<AudioTrack>) => void;
  addAudioTrack: (track: AudioTrack) => void;
  removeAudioTrack: (trackId: string) => void;
  setZoom: (zoom: number) => void;
  setSnapEnabled: (enabled: boolean) => void;
  setActivePanel: (panel: EditorState['activePanel']) => void;
  selectTrack: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;
}
