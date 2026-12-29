'use client';
import { CalendarDays, Menu } from 'lucide-react';
import { useCurrentStaff } from '@/features/auth/hooks/useCurrentStaff';
import NotificationBell from './NotificationBell';

export default function AdminTopbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { data: staff } = useCurrentStaff();
  const name = staff?.fullName ?? 'Admin';
  const role = String(staff?.role ?? 'Staff').replace(/_/g, ' ').toLowerCase();
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  return (
    <header className="z-30 flex h-[74px] shrink-0 items-center justify-between gap-4 border-b border-[#E5EAF3] bg-white px-4 shadow-[0_8px_20px_-18px_rgba(38,54,80,0.2)] sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-transparent text-[#66748B] transition hover:border-[#E5EAF3] hover:bg-[#F7F8FB] hover:text-[#263650] lg:hidden"
        >
          <Menu size={20} aria-hidden />
        </button>
        <div className="hidden min-w-0 sm:block">
          <p className="truncate text-[15px] font-semibold tracking-tight text-[#263650]">
            Welcome back, {name.split(' ')[0]}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#8A94A6]">
            Here is your overview for today.
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        <div
          suppressHydrationWarning
          className="hidden items-center gap-2 rounded-xl border border-[#E5EAF3] bg-[#FAFBFD] px-3 py-2 text-[11px] font-semibold text-[#475569] shadow-[0_4px_10px_-8px_rgba(38,54,80,0.18)] md:flex"
        >
          <span className="grid h-5 w-5 place-items-center rounded-md bg-blue-50 text-[#2563EB] ring-1 ring-blue-200/70">
            <CalendarDays size={12} aria-hidden />
          </span>
          <span suppressHydrationWarning>{today}</span>
        </div>

        <NotificationBell />

        <div className="hidden h-7 w-px bg-[#EDF0F5] sm:block" />

        <div className="flex items-center gap-2.5 rounded-xl border border-[#E5EAF3] bg-[#FAFBFD] px-2.5 py-1.5 shadow-[0_4px_10px_-8px_rgba(38,54,80,0.18)]">
          <div className="hidden text-right text-[11px] leading-tight sm:block">
            <p className="font-semibold text-[#263650]">{name}</p>
            <p className="mt-0.5 text-[10px] font-medium capitalize text-[#8A94A6]">{role}</p>
          </div>
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-[11px] font-bold text-[#2563EB] ring-1 ring-blue-200/80">
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
}