'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function Header() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserEmail(user?.email ?? null);
    });
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  }

  const initials = userEmail ? userEmail.slice(0, 2).toUpperCase() : '??';

  return (
    <header className="flex items-center justify-between px-6 py-4" style={{ backgroundColor: '#111111', borderBottom: '1px solid #2A2A2A' }}>
      <div className="flex items-center gap-8">
        <Link href="/dashboard" className="text-xl font-bold" style={{ color: '#C9A84C' }}>
          Almanac Video
        </Link>
        <nav className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: '#A0A0A0' }}
          >
            Dashboard
          </Link>
          <Link
            href="/templates"
            className="text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: '#A0A0A0' }}
          >
            Templates
          </Link>
        </nav>
      </div>

      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-colors"
          style={{ backgroundColor: '#C9A84C', color: '#0A0A0A' }}
        >
          {initials}
        </button>

        {dropdownOpen && (
          <div
            className="absolute right-0 mt-2 w-56 rounded-lg py-1 shadow-lg"
            style={{ backgroundColor: '#1A1A1A', border: '1px solid #2A2A2A' }}
          >
            {userEmail && (
              <div className="px-4 py-2 text-xs truncate" style={{ color: '#666666', borderBottom: '1px solid #2A2A2A' }}>
                {userEmail}
              </div>
            )}
            <button
              onClick={handleSignOut}
              className="w-full px-4 py-2 text-left text-sm transition-colors hover:opacity-80"
              style={{ color: '#EF4444' }}
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
