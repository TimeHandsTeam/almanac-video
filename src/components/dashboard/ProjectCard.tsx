'use client';

import Link from 'next/link';
import type { Project } from '@/types/project';

const STATUS_COLORS: Record<Project['status'], string> = {
  draft: '#A0A0A0',
  generating: '#3B82F6',
  ready: '#22C55E',
  rendering: '#F59E0B',
  published: '#C9A84C',
};

export default function ProjectCard({ project }: { project: Project }) {
  const statusColor = STATUS_COLORS[project.status];
  const date = new Date(project.updated_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Link
      href={`/editor/${project.id}`}
      className="block rounded-xl p-5 transition-colors hover:brightness-110"
      style={{
        backgroundColor: '#1A1A1A',
        border: '1px solid #2A2A2A',
      }}
    >
      {/* Thumbnail placeholder */}
      <div
        className="mb-4 flex items-center justify-center rounded-lg text-xs font-medium"
        style={{
          backgroundColor: '#111111',
          color: '#666666',
          aspectRatio: project.aspect_ratio === '16:9' ? '16/9' : project.aspect_ratio === '9:16' ? '9/16' : project.aspect_ratio === '1:1' ? '1/1' : '4/5',
          maxHeight: 160,
        }}
      >
        {project.aspect_ratio}
      </div>

      <h3 className="text-sm font-semibold truncate" style={{ color: '#FFFFFF' }}>
        {project.title}
      </h3>

      <div className="mt-2 flex items-center justify-between">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
          style={{ backgroundColor: `${statusColor}20`, color: statusColor }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: statusColor }} />
          {project.status}
        </span>
        <span className="text-xs" style={{ color: '#666666' }}>
          {date}
        </span>
      </div>
    </Link>
  );
}
