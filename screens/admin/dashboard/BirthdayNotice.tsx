'use client';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Button from '@/shared/ui/Button';
import axios from '@/shared/utils/axiosInstance';
import { useCurrentStaff } from '@/features/auth/hooks/useCurrentStaff';
import CustomerLink from '@/shared/ui/CustomerLink';

type Upcoming = { key: string; name: string; type: 'staff' | 'customer'; date: string; daysLeft: number };

const SEEN = 'seenBirthdays';
const readSeen = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(SEEN) ?? '[]');
  } catch {
    return [];
  }
};
const when = (days: number) =>
  days === 0 ? 'today' : days === 1 ? 'tomorrow' : days === 7 ? 'in a week' : `in ${days} days`;

const CONFETTI = ['🎉', '🎊', '✨', '🎈', '🎁', '🥳'];
// Fixed spread, so the pieces do not jump around when the page re-renders.
const PIECES = Array.from({ length: 28 }, (_, n) => ({
  emoji: CONFETTI[n % CONFETTI.length],
  style: {
    left: `${(n * 37) % 100}%`,
    fontSize: `${16 + ((n * 7) % 18)}px`,
    animationDelay: `${-((n * 13) % 60) / 10}s`,
    animationDuration: `${5 + ((n * 11) % 40) / 10}s`,
  },
}));
const MOTION = `
@keyframes bd-fade { from { opacity: 0 } }
@keyframes bd-pop { 0% { opacity: 0; transform: scale(.3) rotate(-12deg) } 70% { opacity: 1; transform: scale(1.15) rotate(4deg) } 100% { transform: none } }
@keyframes bd-bounce { 0%, 100% { transform: translateY(0) rotate(-3deg) } 50% { transform: translateY(-14px) rotate(3deg) } }
@keyframes bd-rise { from { opacity: 0; transform: translateY(24px) } }
@keyframes bd-fall { from { transform: translateY(-10vh) rotate(0) } to { transform: translateY(110vh) rotate(360deg) } }
.bd-screen { animation: bd-fade .4s ease both }
.bd-pop { animation: bd-pop .7s cubic-bezier(.2,.8,.3,1) both }
.bd-bounce { animation: bd-bounce 2.4s ease-in-out .7s infinite }
.bd-rise { animation: bd-rise .5s ease both }
.bd-fall { position: absolute; top: 0; animation: bd-fall linear infinite }
@media (prefers-reduced-motion: reduce) {
  .bd-screen, .bd-pop, .bd-bounce, .bd-rise { animation: none }
  .bd-fall { display: none }
}
`;

/** Covers the screen for the MD, once for each birthday coming up within a week. */
export default function BirthdayNotice() {
  const isMd = useCurrentStaff().data?.role === 'MD';
  const { data } = useQuery<Upcoming[]>({
    queryKey: ['birthdays', 'upcoming'],
    queryFn: () => axios.get<Upcoming[]>('/api/birthdays/upcoming').then((r) => r.data),
    enabled: isMd,
  });
  const [closed, setClosed] = useState<string[]>([]);
  const due = isMd ? (data ?? []).filter((b) => !closed.includes(b.key) && !readSeen().includes(b.key)) : [];
  const open = due.length > 0;

  const close = () => {
    const keys = due.map((b) => b.key);
    try {
      // Only the latest are kept, so the list cannot grow for ever.
      localStorage.setItem(SEEN, JSON.stringify([...readSeen(), ...keys].slice(-500)));
    } catch {
      // Storage is blocked: the notice still closes for this visit.
    }
    setClosed((old) => [...old, ...keys]);
  };

  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = before;
    };
  }, [open]);

  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="birthday-title" onKeyDown={(e) => e.key === 'Escape' && close()}
      className="bd-screen fixed inset-0 z-[100] overflow-y-auto bg-gradient-to-br from-[#FDF2F8] via-white to-[#EEF2FF]">
      <style>{MOTION}</style>
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        {PIECES.map((p, n) => <span key={n} className="bd-fall opacity-80" style={p.style}>{p.emoji}</span>)}
      </div>
      <div className="relative mx-auto flex min-h-full max-w-lg flex-col items-center justify-center gap-6 p-6 text-center">
        <div aria-hidden className="bd-pop">
          <div className="bd-bounce text-[88px] leading-none">🎂</div>
        </div>
        <h2 id="birthday-title" className="bd-rise text-[30px] font-extrabold tracking-tight text-[#14213D]">
          {due.length === 1 ? 'A birthday is coming up' : 'Birthdays are coming up'} <span aria-hidden>🎉</span>
        </h2>
        <ul className="w-full space-y-3">
          {due.map((b, n) => (
            <li key={b.key} style={{ animationDelay: `${0.2 + Math.min(n, 8) * 0.12}s` }}
              className="bd-rise rounded-2xl border border-[#FBCFE8] bg-white/90 p-4 shadow-[0_10px_30px_-18px_rgba(219,39,119,0.5)]">
              <p className="text-[18px] font-bold text-[#14213D]">
                <span aria-hidden>{b.daysLeft === 0 ? '🥳 ' : '🎈 '}</span>{b.type === 'customer' ? <span onClick={close}><CustomerLink id={Number(b.key.split('-')[1])}>{b.name}</CustomerLink></span> : b.name}’s birthday is {when(b.daysLeft)}
              </p>
              <p className="mt-1 text-[13px] text-[#5B6475]">
                <span aria-hidden>{b.type === 'staff' ? '🧑‍💼 ' : '🤝 '}</span>
                {b.type === 'staff' ? 'Staff' : 'Customer'}, {new Date(`${b.date}T00:00:00`).toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </li>
          ))}
        </ul>
        <Button autoFocus onClick={close}>Continue to dashboard</Button>
      </div>
    </div>
  );
}
