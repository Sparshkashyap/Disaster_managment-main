import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, Menu, ChevronDown, User as UserIcon, Settings, LogOut, Check, CheckCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { notificationService } from '@/services';
import { useFetch } from '@/hooks/useFetch';
import type { Notification } from '@/types';
import { formatRelativeTime, cn } from '@/utils';

const typeColor: Record<Notification['type'], string> = {
  critical: 'bg-critical',
  warning: 'bg-warning',
  info: 'bg-info',
  success: 'bg-safe',
};

export function Navbar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { user, logout } = useAuth();
  const { toast } = useUI();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const { data: notifications, refetch } = useFetch(() => notificationService.list(), []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!user) return null;
  const unread = notifications?.filter((n) => !n.read).length ?? 0;

  const handleLogout = async () => {
    await logout();
    toast({ title: 'Signed out', type: 'info' });
    navigate('/login');
  };

  const handleMarkAllRead = async () => {
    await notificationService.markAllRead();
    refetch();
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-slate-800 bg-slate-900/95 px-4 backdrop-blur-md">
      <button
        onClick={onOpenMobile}
        className="text-slate-400 hover:text-slate-200 lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="relative hidden flex-1 max-w-md sm:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          placeholder="Search incidents, resources, people…"
          className="w-full rounded-lg border border-slate-700 bg-slate-800/60 py-2 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
          aria-label="Global search"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.currentTarget.value) {
              navigate(`/map?q=${encodeURIComponent(e.currentTarget.value)}`);
            }
          }}
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-critical px-1 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 overflow-hidden rounded-xl border border-slate-700 bg-slate-850 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3">
                <span className="text-sm font-semibold text-slate-200">Notifications</span>
                {unread > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="flex items-center gap-1 text-xs text-accent-400 hover:text-accent-300"
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications?.length === 0 && (
                  <p className="py-8 text-center text-sm text-slate-500">No notifications</p>
                )}
                {notifications?.map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      'flex gap-3 border-b border-slate-800 px-4 py-3 last:border-0 hover:bg-slate-800/50',
                      !n.read && 'bg-slate-800/30'
                    )}
                  >
                    <span className={cn('mt-1.5 h-2 w-2 flex-shrink-0 rounded-full', typeColor[n.type])} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-200">{n.title}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{n.message}</p>
                      <p className="mt-1 text-[11px] text-slate-500">{formatRelativeTime(n.at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile menu */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen((o) => !o)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-slate-300 hover:bg-slate-800"
            aria-label="User menu"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-600 text-sm font-semibold text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <span className="hidden text-sm font-medium sm:block">{user.name.split(' ')[0]}</span>
            <ChevronDown className="hidden h-4 w-4 text-slate-500 sm:block" />
          </button>
          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-xl border border-slate-700 bg-slate-850 shadow-xl">
              <div className="border-b border-slate-700 px-4 py-3">
                <p className="text-sm font-medium text-slate-200">{user.name}</p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
                <span className="mt-1.5 inline-block rounded-full bg-slate-700 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-300">
                  {user.role}
                </span>
              </div>
              <div className="py-1">
                <button className="flex w-full items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800">
                  <UserIcon className="h-4 w-4" /> Profile
                </button>
                <button className="flex w-full items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800">
                  <Settings className="h-4 w-4" /> Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-critical hover:bg-slate-800"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
