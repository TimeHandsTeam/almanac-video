'use client';

import { useState, useEffect } from 'react';
import type { SocialPlatform } from '@/types/social';

const PLATFORM_LABELS: Record<SocialPlatform, string> = {
  youtube: 'YouTube',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  facebook: 'Facebook',
  twitter: 'X (Twitter)',
};

const PLATFORM_COLORS: Record<SocialPlatform, string> = {
  youtube: '#FF0000',
  tiktok: '#00F2EA',
  instagram: '#E4405F',
  facebook: '#1877F2',
  twitter: '#1DA1F2',
};

interface ConnectedAccount {
  id: string;
  platform: SocialPlatform;
  account_name: string;
}

interface PlatformStatus {
  status: 'idle' | 'publishing' | 'done' | 'failed';
  postUrl?: string;
  error?: string;
}

interface PublishDialogProps {
  projectId: string;
  projectTitle: string;
  projectDescription: string;
  open: boolean;
  onClose: () => void;
}

export function PublishDialog({
  projectId,
  projectTitle,
  projectDescription,
  open,
  onClose,
}: PublishDialogProps) {
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<SocialPlatform>>(new Set());
  const [title, setTitle] = useState(projectTitle);
  const [description, setDescription] = useState(projectDescription || '');
  const [tags, setTags] = useState('');
  const [statuses, setStatuses] = useState<Record<string, PlatformStatus>>({});

  useEffect(() => {
    if (!open) return;
    setTitle(projectTitle);
    setDescription(projectDescription || '');
    fetchAccounts();
  }, [open, projectTitle, projectDescription]);

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/social/accounts');
      const data = await res.json();
      if (Array.isArray(data)) setAccounts(data);
    } catch { /* ignore */ }
    setLoading(false);
  };

  const togglePlatform = (platform: SocialPlatform) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(platform)) next.delete(platform);
      else next.add(platform);
      return next;
    });
  };

  const publish = async () => {
    const platforms = Array.from(selected);
    if (platforms.length === 0) return;

    // Initialize statuses
    const initial: Record<string, PlatformStatus> = {};
    platforms.forEach((p) => (initial[p] = { status: 'publishing' }));
    setStatuses(initial);

    // Publish to each platform in parallel
    await Promise.allSettled(
      platforms.map(async (platform) => {
        try {
          const res = await fetch(`/api/social/publish/${platform}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              projectId,
              title,
              description,
              tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
              visibility: 'public',
            }),
          });
          const data = await res.json();

          if (res.ok && data.postUrl) {
            setStatuses((prev) => ({
              ...prev,
              [platform]: { status: 'done', postUrl: data.postUrl },
            }));
          } else {
            setStatuses((prev) => ({
              ...prev,
              [platform]: { status: 'failed', error: data.error || 'Failed' },
            }));
          }
        } catch {
          setStatuses((prev) => ({
            ...prev,
            [platform]: { status: 'failed', error: 'Network error' },
          }));
        }
      })
    );
  };

  const isPublishing = Object.values(statuses).some((s) => s.status === 'publishing');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl border border-[#2A2A2A] bg-[#111111] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">Publish Video</h2>
          <button
            onClick={onClose}
            disabled={isPublishing}
            className="text-[#666666] hover:text-white transition-colors text-xl leading-none disabled:opacity-50"
          >
            &times;
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-[#A0A0A0]">Loading accounts...</p>
        ) : accounts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-[#A0A0A0] mb-4">No social accounts connected</p>
            <a
              href="/settings"
              className="inline-block rounded-lg bg-[#C9A84C] px-4 py-2 text-sm font-semibold text-black hover:bg-[#D4B85E] transition-colors"
            >
              Connect Accounts
            </a>
          </div>
        ) : (
          <>
            {/* Platform selection */}
            <div className="mb-5">
              <label className="block text-sm text-[#A0A0A0] mb-2">Platforms</label>
              <div className="flex flex-wrap gap-2">
                {accounts.map((acc) => (
                  <button
                    key={acc.id}
                    onClick={() => togglePlatform(acc.platform)}
                    disabled={isPublishing}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                      selected.has(acc.platform)
                        ? 'border-[#C9A84C] bg-[#C9A84C]/10 text-white'
                        : 'border-[#2A2A2A] bg-[#1A1A1A] text-[#A0A0A0] hover:border-[#444]'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: PLATFORM_COLORS[acc.platform] }}
                    />
                    {PLATFORM_LABELS[acc.platform]}
                    <span className="text-xs text-[#666666]">{acc.account_name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div className="mb-4">
              <label className="block text-sm text-[#A0A0A0] mb-1">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isPublishing}
                className="w-full rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] px-3 py-2 text-sm text-white placeholder-[#666666] focus:border-[#C9A84C] focus:outline-none disabled:opacity-50"
              />
            </div>

            {/* Description */}
            <div className="mb-4">
              <label className="block text-sm text-[#A0A0A0] mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isPublishing}
                rows={3}
                className="w-full rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] px-3 py-2 text-sm text-white placeholder-[#666666] focus:border-[#C9A84C] focus:outline-none resize-none disabled:opacity-50"
              />
            </div>

            {/* Tags */}
            <div className="mb-6">
              <label className="block text-sm text-[#A0A0A0] mb-1">Tags (comma-separated)</label>
              <input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                disabled={isPublishing}
                placeholder="video, creative, content"
                className="w-full rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] px-3 py-2 text-sm text-white placeholder-[#666666] focus:border-[#C9A84C] focus:outline-none disabled:opacity-50"
              />
            </div>

            {/* Per-platform status */}
            {Object.keys(statuses).length > 0 && (
              <div className="mb-4 space-y-2">
                {Object.entries(statuses).map(([platform, s]) => (
                  <div key={platform} className="flex items-center justify-between rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] px-3 py-2">
                    <span className="text-sm text-white">
                      {PLATFORM_LABELS[platform as SocialPlatform]}
                    </span>
                    {s.status === 'publishing' && (
                      <span className="text-xs text-[#C9A84C]">Publishing...</span>
                    )}
                    {s.status === 'done' && (
                      <a
                        href={s.postUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#22C55E] hover:underline"
                      >
                        Published
                      </a>
                    )}
                    {s.status === 'failed' && (
                      <span className="text-xs text-[#EF4444]" title={s.error}>
                        Failed
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Publish button */}
            <button
              onClick={publish}
              disabled={selected.size === 0 || isPublishing}
              className="w-full rounded-lg bg-[#C9A84C] px-4 py-2.5 text-sm font-semibold text-black hover:bg-[#D4B85E] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPublishing ? 'Publishing...' : `Publish to ${selected.size} platform${selected.size !== 1 ? 's' : ''}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
