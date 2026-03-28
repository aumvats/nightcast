'use client';

import Link from 'next/link';
import { useEffect, useState, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';
import { cn } from '@/lib/utils';

export function Header() {
  const [user, setUser] = useState<User | null>(null);
  const supabase = useMemo(() => createClient(), []);
  const pathname = usePathname();

  useEffect(() => {
    supabase.auth.getUser().then((result: { data: { user: User | null } }) => {
      setUser(result.data.user);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event: string, session: { user: User | null } | null) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, [supabase]);

  const navLinkClass = (href: string) =>
    cn(
      'text-sm transition-colors duration-200 relative py-1',
      pathname === href
        ? 'text-foreground font-medium'
        : 'text-muted hover:text-foreground'
    );

  return (
    <header className="border-b border-border/70 bg-surface/60 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <svg className="h-6 w-6 text-accent transition-transform duration-200 group-hover:scale-110" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
          </svg>
          <span className="font-heading text-lg font-bold text-foreground tracking-tight">NightCast</span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link href="/" className={cn(navLinkClass('/'), 'px-3 py-2 rounded-[8px] hover:bg-border/30')}>
            Tonight
          </Link>
          <Link href="/forecast" className={cn(navLinkClass('/forecast'), 'px-3 py-2 rounded-[8px] hover:bg-border/30')}>
            Forecast
          </Link>
          {user ? (
            <>
              <Link href="/settings" className={cn(navLinkClass('/settings'), 'px-3 py-2 rounded-[8px] hover:bg-border/30')}>
                Settings
              </Link>
              <button
                onClick={async () => {
                  await supabase.auth.signOut();
                  window.location.href = '/';
                }}
                className="text-sm text-muted hover:text-foreground transition-colors duration-200 cursor-pointer px-3 py-2 rounded-[8px] hover:bg-border/30"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              href="/auth/login"
              className="text-sm bg-primary text-white px-4 py-1.5 rounded-[8px] font-medium hover:bg-primary/85 transition-all duration-200 active:scale-[0.97] ml-2"
            >
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
