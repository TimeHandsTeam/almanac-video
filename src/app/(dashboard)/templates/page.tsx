'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Template } from '@/types/project';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/templates')
      .then((r) => r.json())
      .then((data) => {
        setTemplates(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function createFromTemplate(template: Template) {
    setCreating(template.id);
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: template.name,
        aspect_ratio: template.aspectRatio,
        template_id: template.id,
      }),
    });

    if (res.ok) {
      const project = await res.json();
      router.push(`/editor/${project.id}`);
    }
    setCreating(null);
  }

  const CATEGORY_COLORS: Record<string, string> = {
    social: '#3B82F6',
    marketing: '#C9A84C',
    education: '#22C55E',
    entertainment: '#8B5CF6',
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: '#FFFFFF' }}>
          Templates
        </h1>
        <p className="mt-1 text-sm" style={{ color: '#666666' }}>
          Pick a template to start your next video project.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="text-sm" style={{ color: '#666666' }}>Loading templates...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {templates.map((t) => {
            const catColor = CATEGORY_COLORS[t.category] ?? '#A0A0A0';
            return (
              <button
                key={t.id}
                onClick={() => createFromTemplate(t)}
                disabled={creating !== null}
                className="rounded-xl p-5 text-left transition-colors hover:brightness-110 disabled:opacity-50"
                style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A' }}
              >
                {/* Preview placeholder */}
                <div
                  className="mb-4 flex items-center justify-center rounded-lg text-xs font-medium"
                  style={{
                    backgroundColor: '#111111',
                    color: '#666666',
                    height: 120,
                  }}
                >
                  {t.defaultScenes.length} scenes
                </div>

                <h3 className="text-sm font-semibold" style={{ color: '#FFFFFF' }}>
                  {creating === t.id ? 'Creating...' : t.name}
                </h3>

                <p className="mt-1 text-xs line-clamp-2" style={{ color: '#666666' }}>
                  {t.description}
                </p>

                <div className="flex gap-2 mt-3">
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ backgroundColor: `${catColor}20`, color: catColor }}
                  >
                    {t.category}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: '#2A2A2A', color: '#A0A0A0' }}
                  >
                    {t.aspectRatio}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
