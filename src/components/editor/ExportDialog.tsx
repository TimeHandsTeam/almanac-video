'use client';

import { useState, useEffect, useCallback } from 'react';

type Resolution = '720p' | '1080p';

interface ExportDialogProps {
  projectId: string;
  open: boolean;
  onClose: () => void;
  onPublish: () => void;
}

export function ExportDialog({ projectId, open, onClose, onPublish }: ExportDialogProps) {
  const [resolution, setResolution] = useState<Resolution>('1080p');
  const [renderId, setRenderId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'rendering' | 'completed' | 'failed'>('idle');
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pollStatus = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/render/status/${id}`);
      const data = await res.json();

      if (data.status === 'completed') {
        setStatus('completed');
        setProgress(100);
        // Fetch download URL
        const dlRes = await fetch(`/api/render/download/${id}`);
        const dlData = await dlRes.json();
        if (dlData.downloadUrl) setDownloadUrl(dlData.downloadUrl);
      } else if (data.status === 'failed') {
        setStatus('failed');
        setError(data.error_message || 'Render failed');
      } else {
        setProgress(data.progress || 0);
      }
    } catch {
      setStatus('failed');
      setError('Failed to check render status');
    }
  }, []);

  useEffect(() => {
    if (!renderId || status === 'completed' || status === 'failed') return;

    const interval = setInterval(() => pollStatus(renderId), 2000);
    return () => clearInterval(interval);
  }, [renderId, status, pollStatus]);

  const startExport = async () => {
    setStatus('rendering');
    setProgress(0);
    setError(null);
    setDownloadUrl(null);

    try {
      const res = await fetch('/api/render/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, resolution }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus('failed');
        setError(data.error || 'Failed to start render');
        return;
      }

      setRenderId(data.renderId);
    } catch {
      setStatus('failed');
      setError('Network error');
    }
  };

  const handleClose = () => {
    if (status !== 'rendering') {
      setStatus('idle');
      setRenderId(null);
      setProgress(0);
      setDownloadUrl(null);
      setError(null);
    }
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-[#2A2A2A] bg-[#111111] p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">Export Video</h2>
          <button
            onClick={handleClose}
            className="text-[#666666] hover:text-white transition-colors text-xl leading-none"
          >
            &times;
          </button>
        </div>

        {status === 'idle' && (
          <>
            <div className="mb-6">
              <label className="block text-sm text-[#A0A0A0] mb-2">Resolution</label>
              <div className="flex gap-3">
                {(['720p', '1080p'] as Resolution[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setResolution(r)}
                    className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
                      resolution === r
                        ? 'border-[#C9A84C] bg-[#C9A84C]/10 text-[#C9A84C]'
                        : 'border-[#2A2A2A] bg-[#1A1A1A] text-[#A0A0A0] hover:border-[#444]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={startExport}
              className="w-full rounded-lg bg-[#C9A84C] px-4 py-2.5 text-sm font-semibold text-black hover:bg-[#D4B85E] transition-colors"
            >
              Export
            </button>
          </>
        )}

        {status === 'rendering' && (
          <div className="space-y-4">
            <p className="text-sm text-[#A0A0A0]">Rendering your video...</p>
            <div className="h-2 rounded-full bg-[#1A1A1A] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#C9A84C] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-[#666666] text-center">{progress}%</p>
          </div>
        )}

        {status === 'completed' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#22C55E]">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <p className="text-sm font-medium">Export complete!</p>
            </div>

            <div className="flex gap-3">
              {downloadUrl && (
                <a
                  href={downloadUrl}
                  download
                  className="flex-1 rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#222] transition-colors text-center"
                >
                  Download
                </a>
              )}
              <button
                onClick={() => {
                  handleClose();
                  onPublish();
                }}
                className="flex-1 rounded-lg bg-[#C9A84C] px-4 py-2.5 text-sm font-semibold text-black hover:bg-[#D4B85E] transition-colors"
              >
                Publish
              </button>
            </div>
          </div>
        )}

        {status === 'failed' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#EF4444]">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              <p className="text-sm font-medium">Export failed</p>
            </div>
            {error && <p className="text-xs text-[#A0A0A0]">{error}</p>}
            <button
              onClick={() => setStatus('idle')}
              className="w-full rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#222] transition-colors"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
