'use client';
import { useEffect, useRef, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

export type Range = { from: string; to: string };
export const day = (d: Date) => d.toLocaleDateString('en-CA');
const pretty = (s: string) =>
  new Date(`${s}T00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export function presets(): [string, Range][] {
  const n = new Date(),
    y = n.getFullYear(),
    m = n.getMonth(),
    d = n.getDate(),
    today = day(n);
  return [
    ['Today', { from: today, to: today }],
    ['Yesterday', { from: day(new Date(y, m, d - 1)), to: day(new Date(y, m, d - 1)) }],
    ['Last 7 days', { from: day(new Date(y, m, d - 6)), to: today }],
    ['This month', { from: day(new Date(y, m, 1)), to: today }],
    ['Last month', { from: day(new Date(y, m - 1, 1)), to: day(new Date(y, m, 0)) }],
  ];
}

export default function DateRange({
  value,
  onChange,
}: {
  value: Range;
  onChange: (range: Range) => void;
}) {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState('');
  const [month, setMonth] = useState(() => new Date(`${value.to}T00:00`));
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', click);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', click);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  const y = month.getFullYear(),
    m = month.getMonth();
  const blanks = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) =>
    day(new Date(y, m, i + 1)),
  );
  const apply = (range: Range) => {
    onChange(range);
    setStart('');
    setOpen(false);
  };
  const pick = (d: string) =>
    start ? apply(start < d ? { from: start, to: d } : { from: d, to: start }) : setStart(d);

  const label =
    presets().find(([, r]) => r.from === value.from && r.to === value.to)?.[0] ??
    (value.from === value.to ? pretty(value.from) : `${pretty(value.from)} – ${pretty(value.to)}`);

  const todayStr = day(new Date());
  const arrow =
    'grid h-8 w-8 place-items-center rounded-lg border border-transparent text-[#5B6475] transition hover:border-blue-200/80 hover:bg-blue-50 hover:text-[#2563EB]';

  return (
    <div ref={root} className="relative text-[#263650]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setStart('');
          setOpen(!open);
        }}
        className={`flex h-10 items-center gap-2 rounded-xl border bg-white px-3.5 text-xs font-semibold shadow-[0_6px_14px_-10px_rgba(38,54,80,0.2)] transition duration-150 ${
          open
            ? 'border-blue-300 ring-2 ring-blue-100 text-[#1D4ED8]'
            : 'border-[#E5EAF3] text-[#263650] hover:border-blue-200 hover:bg-[#FAFBFD]'
        }`}
      >
        <span className="grid h-6 w-6 place-items-center rounded-lg bg-blue-50 text-[#2563EB] ring-1 ring-blue-200/70">
          <CalendarDays size={13} aria-hidden />
        </span>
        <span>{label}</span>
        <ChevronDown
          size={14}
          className={`text-[#69768C] transition-transform duration-200 ${open ? 'rotate-180 text-[#2563EB]' : ''}`}
          aria-hidden
        />
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-30 flex w-[min(92vw,440px)] flex-col overflow-hidden rounded-2xl border border-[#E5EAF3] bg-white shadow-[0_18px_40px_-14px_rgba(38,54,80,0.22)] sm:flex-row">
          <div className="flex flex-wrap gap-1 border-b border-[#EDF0F5] bg-[#FAFBFD] p-2.5 sm:w-32 sm:flex-col sm:border-b-0 sm:border-r">
            <p className="mb-1 hidden px-2 text-[10px] font-bold uppercase tracking-wider text-[#8A94A6] sm:block">
              Presets
            </p>
            {presets().map(([name, range]) => {
              const active = name === label;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => apply(range)}
                  className={`rounded-lg px-2.5 py-2 text-left text-xs font-medium transition ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-[0_6px_14px_-6px_rgba(37,99,235,0.5)]'
                      : 'text-[#475569] hover:bg-blue-50 hover:text-[#1D4ED8]'
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>

          <div className="flex-1 p-3.5">
            <div className="flex items-center justify-between">
              <button
                type="button"
                aria-label="Previous month"
                className={arrow}
                onClick={() => setMonth(new Date(y, m - 1, 1))}
              >
                <ChevronLeft size={16} />
              </button>
              <p className="text-[13px] font-semibold text-[#263650]">
                {month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
              </p>
              <button
                type="button"
                aria-label="Next month"
                className={arrow}
                onClick={() => setMonth(new Date(y, m + 1, 1))}
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-7 gap-y-1 text-center text-[11px]">
              {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((w) => (
                <span key={w} className="pb-1 font-semibold text-[#8A94A6]">
                  {w}
                </span>
              ))}
              {Array.from({ length: blanks }, (_, i) => (
                <span key={`b${i}`} />
              ))}
              {days.map((d) => {
                const edge = start ? d === start : d === value.from || d === value.to;
                const inside = !start && d > value.from && d < value.to;
                const isToday = d === todayStr;
                return (
                  <button
                    key={d}
                    type="button"
                    aria-label={pretty(d)}
                    aria-pressed={edge}
                    onClick={() => pick(d)}
                    className={`h-8 rounded-lg font-medium tabular-nums transition ${
                      edge
                        ? 'bg-[#2563EB] text-white shadow-[0_6px_12px_-6px_rgba(37,99,235,0.5)]'
                        : inside
                          ? 'bg-blue-50 text-[#1D4ED8]'
                          : isToday
                            ? 'text-[#2563EB] ring-1 ring-inset ring-blue-200 hover:bg-blue-50'
                            : 'text-[#334155] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    {Number(d.slice(8))}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-[#F7F8FB] px-2.5 py-1.5 text-[11px] font-medium text-[#69768C]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${start ? 'bg-amber-400' : 'bg-blue-400'}`}
                aria-hidden
              />
              {start ? `Now pick the end date (from ${pretty(start)})` : 'Pick a start date'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}