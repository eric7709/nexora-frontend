'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck } from 'lucide-react';
import { useCurrentStaff } from '@/features/auth/hooks/useCurrentStaff';
import { notificationPath } from '@/features/notification/target';
import type { NotificationResponse } from '@/features/notification/types';
import { playChime, unlockChime } from '@/shared/utils/chime';
import { useNotifications } from '@/features/notification/hooks/useNotifications';
import { useUnreadNotificationCount } from '@/features/notification/hooks/useUnreadNotificationCount';
import { useMarkNotificationRead } from '@/features/notification/hooks/useMarkNotificationRead';
import { useMarkAllNotificationsRead } from '@/features/notification/hooks/useMarkAllNotificationsRead';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const count = useUnreadNotificationCount().data ?? 0;
  const list = useNotifications().data;
  const rows = list?.content ?? [];
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const newest = list ? Math.max(0, ...list.content.map((n) => n.id)) : undefined;
  const heard = useRef<number>(undefined);
  const router = useRouter();
  const role = useCurrentStaff().data?.role;

  const select = (n: NotificationResponse) => {
    if (!n.read) markRead.mutate(n.id);
    const path = role && notificationPath(n, role);
    if (!path) return;
    setOpen(false);
    router.push(path);
  };

  useEffect(() => {
    // pointerup, not pointerdown: on phones only the end of a tap lets sound play.
    window.addEventListener('pointerup', unlockChime);
    window.addEventListener('keydown', unlockChime);
    return () => {
      window.removeEventListener('pointerup', unlockChime);
      window.removeEventListener('keydown', unlockChime);
    };
  }, []);

  // Chime for arrivals only, not for what was already there when the page opened.
  useEffect(() => {
    if (newest === undefined) return;
    if (heard.current !== undefined && newest > heard.current) playChime();
    heard.current = Math.max(newest, heard.current ?? 0);
  }, [newest]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={`Notifications, ${count} unread`}
        aria-expanded={open}
        className={`relative grid h-10 w-10 place-items-center rounded-xl border transition duration-150 ${
          open
            ? 'border-blue-200 bg-blue-50 text-[#2563EB] ring-2 ring-blue-100'
            : 'border-transparent text-[#66748B] hover:border-[#E5EAF3] hover:bg-[#F7F8FB] hover:text-[#263650]'
        }`}
      >
        <Bell size={18} aria-hidden />
        {count > 0 && (
          <span className="absolute right-1.5 top-1.5 min-w-4 rounded-full bg-rose-500 px-1 text-center text-[9px] font-bold leading-4 text-white ring-2 ring-white shadow-[0_2px_6px_rgba(244,63,94,0.4)]">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="fixed right-3 top-[68px] z-20 w-[340px] max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-[#E5EAF3] bg-white shadow-[0_18px_40px_-14px_rgba(38,54,80,0.22)]">
            <div className="flex items-center justify-between gap-2 border-b border-[#EDF0F5] bg-[#FAFBFD] px-4 py-3">
              <div className="flex items-center gap-2">
                <p className="text-[13px] font-semibold text-[#263650]">Notifications</p>
                {count > 0 && (
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[#2563EB] ring-1 ring-blue-200/80">
                    {count} new
                  </span>
                )}
              </div>
              {count > 0 && (
                <button
                  type="button"
                  onClick={() => markAll.mutate()}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#2563EB] transition hover:bg-blue-50"
                >
                  <CheckCheck size={13} aria-hidden />
                  Mark all read
                </button>
              )}
            </div>

            <ul className="max-h-80 divide-y divide-[#EDF0F5] overflow-y-auto">
              {rows.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => select(n)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition ${
                      n.read
                        ? 'bg-white hover:bg-[#FAFBFD]'
                        : 'bg-blue-50/40 hover:bg-blue-50/80'
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        n.read ? 'bg-[#E2E8F0]' : 'bg-[#2563EB] ring-2 ring-blue-100'
                      }`}
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[12px] ${
                          n.read ? 'font-medium text-[#69768C]' : 'font-semibold text-[#263650]'
                        }`}
                      >
                        {n.title}
                      </span>
                      <span
                        className={`mt-0.5 block text-[11px] leading-relaxed ${
                          n.read ? 'text-[#94A3B8]' : 'text-[#475569]'
                        }`}
                      >
                        {n.message}
                      </span>
                    </span>
                  </button>
                </li>
              ))}

              {!rows.length && (
                <li className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#F4F6FA] text-[#98A3B5]">
                    <Bell size={18} aria-hidden />
                  </span>
                  <p className="text-[12px] font-medium text-[#69768C]">No notifications yet</p>
                  <p className="text-[11px] text-[#94A3B8]">You’re all caught up.</p>
                </li>
              )}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}