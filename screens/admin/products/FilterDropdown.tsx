'use client';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

interface Props {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  alignRight?: boolean;
  disabled?: boolean;
  /** Matches the height of form inputs. */
  tall?: boolean;
  /** Opens the list above the button, for fields near the bottom of a page. */
  up?: boolean;
}

export default function FilterDropdown({ label, value, options, onChange, alignRight, disabled, tall, up }: Props) {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState('');
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const shown = options.filter((o) => o.label.toLowerCase().includes(term.toLowerCase()));
  const selected = options.find((o) => o.value === value);
  const searchable = options.length > 6;

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', outside);
    return () => document.removeEventListener('mousedown', outside);
  }, [open]);

  const toggle = () => {
    setTerm('');
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(!open);
  };
  const choose = (next: string) => {
    onChange(next);
    setOpen(false);
    trigger.current?.focus();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) return;
    if (e.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
    else if (e.key === 'Tab') setOpen(false);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (i + step + shown.length) % (shown.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (shown[active]) choose(shown[active].value);
    }
  };

  return (
    <div ref={root} className="relative" onKeyDown={onKeyDown}>
      <button
        aria-label={`${label}: ${selected?.label ?? 'All'}`}
        ref={trigger}
        type="button"
        disabled={disabled}
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`flex ${tall ? 'h-10 text-[13px]' : 'h-9 text-xs'} w-full items-center justify-between gap-1.5 rounded-lg border px-3 transition disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2F5BEA]/20 ${
          open ? 'border-[#2F5BEA] bg-white' : 'border-[#E3E7F0] bg-white hover:border-[#B9C3DA]'
        }`}
      >
        <span className="truncate">
          <span className="font-semibold text-[#14213D]">{selected?.label ?? 'All'}</span>
        </span>
        <ChevronDown size={14} className={`shrink-0 text-[#5B6475] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className={`${alignRight ? 'right-0' : 'left-0'} absolute ${up ? 'bottom-[calc(100%+4px)]' : 'top-[calc(100%+4px)]'} z-30 w-full min-w-48 rounded-lg border border-[#E3E7F0] bg-white p-1 shadow-[0_12px_28px_-10px_rgba(16,24,40,0.2)]`}>
          {searchable && (
            <div className="mb-1 flex items-center gap-2 border-b border-[#EDF0F5] px-2">
              <Search size={14} className="text-[#8B93A5]" />
              <input
                autoFocus
                value={term}
                onChange={(e) => { setTerm(e.target.value); setActive(0); }}
                placeholder={`Find ${label.toLowerCase()}`}
                aria-label={`Find ${label.toLowerCase()}`}
                className="h-8 w-full text-xs outline-none"
              />
            </div>
          )}
          <ul role="listbox" aria-label={label} className="max-h-52 overflow-auto">
            {shown.map((o, i) => (
              <li key={o.value} role="option" aria-selected={o.value === value}>
                <button
                  type="button"
                  onClick={() => choose(o.value)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs ${
                    i === active ? 'bg-[#EEF2FF] text-[#2F5BEA]' : 'text-[#14213D]'
                  }`}
                >
                  <span className="truncate">{o.label}</span>
                  {o.value === value && <Check size={14} className="shrink-0 text-[#2F5BEA]" />}
                </button>
              </li>
            ))}
            {!shown.length && <li className="px-2 py-2 text-xs text-[#8B93A5]">No matches</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
