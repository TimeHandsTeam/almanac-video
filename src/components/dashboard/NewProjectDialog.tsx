'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { AspectRatio, Template } from '@/types/project';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function NewProjectDialog({ open, onClose }: Props) {
  const [mode, setMode] = useState<'choose' | 'blank' | 'template'>('choose');
  const [title, setTitle] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (open && mode === 'template' && templates.length === 0) {
      fetch('/api/templates')
        .then((r) => r.json())
        .then((data) => setTemplates(data))
        .catch(() => {});
    }
  }, [open, mode, templates.length]);

  function reset() {
    setMode('choose');
    setTitle('');
    setAspectRatio('16:9');
    setSelectedTemplateId(null);
    setError(null);
    setLoading(false);
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleCreate() {
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    setLoading(true);
    setError(null);

    const body: Record<string, unknown> = { title: title.trim(), aspect_ratio: aspectRatio };
    if (selectedTemplateId) body.template_id = selectedTemplateId;

    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || 'Failed to create project');
      setLoading(false);
      return;
    }

    const project = await res.json();
    handleClose();
    router.push(`/editor/${project.id}`);
  }

  function selectTemplate(t: Template) {
    setSelectedTemplateId(t.id);
    setAspectRatio(t.aspectRatio);
    if (!title) setTitle(t.name);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
      <div
        className="w-full max-w-lg rounded-xl p-6 shadow-2xl"
        style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A' }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold" style={{ color: '#FFFFFF' }}>
            New Project
          </h2>
          <button onClick={handleClose} className="text-sm" style={{ color: '#666666' }}>
            Close
          </button>
        </div>

        {mode === 'choose' && (
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setMode('blank')}
              className="rounded-lg p-6 text-left transition-colors hover:brightness-110"
              style={{ backgroundColor: '#222222', border: '1px solid #2A2A2A' }}
            >
              <div className="text-2xl mb-2">+</div>
              <div className="text-sm font-semibold" style={{ color: '#FFFFFF' }}>Create Blank</div>
              <div className="text-xs mt-1" style={{ color: '#666666' }}>Start from scratch</div>
            </button>
            <button
              onClick={() => setMode('template')}
              className="rounded-lg p-6 text-left transition-colors hover:brightness-110"
              style={{ backgroundColor: '#222222', border: '1px solid #2A2A2A' }}
            >
              <div className="text-2xl mb-2" style={{ color: '#C9A84C' }}>&#9733;</div>
              <div className="text-sm font-semibold" style={{ color: '#FFFFFF' }}>From Template</div>
              <div className="text-xs mt-1" style={{ color: '#666666' }}>Pick a starting point</div>
            </button>
          </div>
        )}

        {mode === 'template' && !selectedTemplateId && (
          <div>
            <button onClick={() => setMode('choose')} className="text-xs mb-4" style={{ color: '#A0A0A0' }}>
              &larr; Back
            </button>
            <div className="grid grid-cols-2 gap-3 max-h-80 overflow-y-auto">
              {templates.map((t) => (
                <button
                  key={t.id}
                  onClick={() => selectTemplate(t)}
                  className="rounded-lg p-4 text-left transition-colors hover:brightness-110"
                  style={{ backgroundColor: '#222222', border: '1px solid #2A2A2A' }}
                >
                  <div className="text-sm font-semibold truncate" style={{ color: '#FFFFFF' }}>{t.name}</div>
                  <div className="text-xs mt-1 line-clamp-2" style={{ color: '#666666' }}>{t.description}</div>
                  <div className="flex gap-2 mt-2">
                    <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#2A2A2A', color: '#A0A0A0' }}>
                      {t.aspectRatio}
                    </span>
                    <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#2A2A2A', color: '#A0A0A0' }}>
                      {t.category}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {(mode === 'blank' || selectedTemplateId) && (
          <div className="space-y-4">
            {mode !== 'blank' && (
              <button onClick={() => { setSelectedTemplateId(null); setTitle(''); }} className="text-xs mb-2" style={{ color: '#A0A0A0' }}>
                &larr; Back to templates
              </button>
            )}
            {mode === 'blank' && (
              <button onClick={() => setMode('choose')} className="text-xs mb-2" style={{ color: '#A0A0A0' }}>
                &larr; Back
              </button>
            )}

            {error && (
              <div className="rounded-lg px-3 py-2 text-xs" style={{ color: '#EF4444', backgroundColor: '#2A1A1A' }}>
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: '#A0A0A0' }}>Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A', color: '#FFFFFF' }}
                placeholder="My awesome video"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: '#A0A0A0' }}>Aspect Ratio</label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                style={{ backgroundColor: '#111111', border: '1px solid #2A2A2A', color: '#FFFFFF' }}
              >
                <option value="16:9">16:9 - Landscape (YouTube)</option>
                <option value="9:16">9:16 - Portrait (TikTok / Reels)</option>
                <option value="1:1">1:1 - Square (Instagram)</option>
                <option value="4:5">4:5 - Portrait (Instagram Post)</option>
              </select>
            </div>

            <button
              onClick={handleCreate}
              disabled={loading}
              className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50"
              style={{ backgroundColor: '#C9A84C', color: '#0A0A0A' }}
            >
              {loading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
