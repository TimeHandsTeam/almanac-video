'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import ProjectCard from '@/components/dashboard/ProjectCard';
import NewProjectDialog from '@/components/dashboard/NewProjectDialog';
import type { Project } from '@/types/project';

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  async function fetchProjects() {
    setLoading(true);
    const res = await fetch('/api/projects');
    if (res.ok) {
      const data = await res.json();
      setProjects(data);
    }
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold" style={{ color: '#FFFFFF' }}>
          My Projects
        </h1>
        <button
          onClick={() => setDialogOpen(true)}
          className="rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors"
          style={{ backgroundColor: '#C9A84C', color: '#0A0A0A' }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#D4B85E')}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#C9A84C')}
        >
          + New Project
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="text-sm" style={{ color: '#666666' }}>Loading projects...</div>
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="text-5xl mb-4" style={{ color: '#2A2A2A' }}>&#127916;</div>
          <h2 className="text-lg font-semibold mb-2" style={{ color: '#FFFFFF' }}>No projects yet</h2>
          <p className="text-sm mb-6" style={{ color: '#666666' }}>
            Create your first video project to get started.
          </p>
          <button
            onClick={() => setDialogOpen(true)}
            className="rounded-lg px-6 py-2.5 text-sm font-semibold transition-colors"
            style={{ backgroundColor: '#C9A84C', color: '#0A0A0A' }}
          >
            Create Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      <NewProjectDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </div>
  );
}
