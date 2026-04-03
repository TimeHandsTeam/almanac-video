'use client';

import { useEffect } from 'react';
import { useEditorStore } from '@/stores/editor-store';
import { PreviewPanel } from './PreviewPanel';
import { SceneList } from './SceneList';
import { Timeline } from './Timeline';
import { PropertiesPanel } from './PropertiesPanel';
import { sampleVideoData } from './sampleData';
import type { VideoData } from '@/types/project';

interface EditorLayoutProps {
  projectId: string;
  initialVideoData: VideoData | null;
}

export function EditorLayout({ projectId, initialVideoData }: EditorLayoutProps) {
  const setVideoData = useEditorStore((s) => s.setVideoData);

  useEffect(() => {
    setVideoData(initialVideoData ?? sampleVideoData);
  }, [initialVideoData, setVideoData]);

  return (
    <div className="flex h-screen w-screen flex-col bg-[#0A0A0A] text-white overflow-hidden">
      {/* Top bar */}
      <header className="flex h-12 shrink-0 items-center border-b border-[#2A2A2A] px-4">
        <h1 className="text-sm font-semibold truncate">
          Project: <span className="text-[#C9A84C]">{projectId}</span>
        </h1>
      </header>

      {/* Main area */}
      <div className="flex flex-1 min-h-0">
        {/* Left sidebar - Scene list */}
        <aside className="w-[250px] shrink-0 border-r border-[#2A2A2A] overflow-y-auto">
          <SceneList />
        </aside>

        {/* Center + bottom */}
        <div className="flex flex-1 flex-col min-w-0">
          {/* Preview */}
          <div className="flex-1 min-h-0">
            <PreviewPanel />
          </div>

          {/* Timeline */}
          <div className="h-[220px] shrink-0 border-t border-[#2A2A2A]">
            <Timeline />
          </div>
        </div>

        {/* Right sidebar - Properties */}
        <aside className="w-[300px] shrink-0 border-l border-[#2A2A2A] overflow-y-auto">
          <PropertiesPanel />
        </aside>
      </div>
    </div>
  );
}
