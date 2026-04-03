'use client';

import { useState, useEffect } from 'react';
import type { SocialPlatform } from '@/types/social';

const ALL_PLATFORMS: SocialPlatform[] = ['youtube', 'tiktok', 'instagram', 'facebook', 'twitter'];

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
  platform_account_id: string;
  account_name: string;
  created_at: string;
}

export function SocialAccountList() {
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/social/accounts');
      const data = await res.json();
      if (Array.isArray(data)) setAccounts(data);
    } catch { /* ignore */ }
    setLoading(false);
  };

  const disconnect = async (accountId: string) => {
    setDisconnecting(accountId);
    try {
      await fetch(`/api/social/accounts?id=${accountId}`, { method: 'DELETE' });
      setAccounts((prev) => prev.filter((a) => a.id !== accountId));
    } catch { /* ignore */ }
    setDisconnecting(null);
  };

  const connectedPlatforms = new Set(accounts.map((a) => a.platform));
  const unconnectedPlatforms = ALL_PLATFORMS.filter((p) => !connectedPlatforms.has(p));

  if (loading) {
    return <p className="text-sm text-[#A0A0A0]">Loading accounts...</p>;
  }

  return (
    <div className="space-y-4">
      {/* Connected accounts */}
      {accounts.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-[#A0A0A0]">Connected</h3>
          {accounts.map((account) => (
            <div
              key={account.id}
              className="flex items-center justify-between rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: PLATFORM_COLORS[account.platform] }}
                />
                <div>
                  <p className="text-sm font-medium text-white">
                    {PLATFORM_LABELS[account.platform]}
                  </p>
                  <p className="text-xs text-[#666666]">{account.account_name}</p>
                </div>
              </div>
              <button
                onClick={() => disconnect(account.id)}
                disabled={disconnecting === account.id}
                className="rounded-md border border-[#2A2A2A] px-3 py-1 text-xs text-[#A0A0A0] hover:text-[#EF4444] hover:border-[#EF4444] transition-colors disabled:opacity-50"
              >
                {disconnecting === account.id ? 'Disconnecting...' : 'Disconnect'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Unconnected platforms */}
      {unconnectedPlatforms.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-[#A0A0A0]">Available</h3>
          {unconnectedPlatforms.map((platform) => (
            <div
              key={platform}
              className="flex items-center justify-between rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-3 h-3 rounded-full opacity-40"
                  style={{ backgroundColor: PLATFORM_COLORS[platform] }}
                />
                <p className="text-sm text-[#666666]">{PLATFORM_LABELS[platform]}</p>
              </div>
              <a
                href={`/api/social/connect/${platform}`}
                className="rounded-md bg-[#C9A84C] px-3 py-1 text-xs font-semibold text-black hover:bg-[#D4B85E] transition-colors"
              >
                Connect
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
