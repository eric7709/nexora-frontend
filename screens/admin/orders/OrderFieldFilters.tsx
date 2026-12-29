import Input from '@/shared/ui/Input';
import type { OrderFilters } from './useOrderFilters';

const LABEL = 'mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]';
const FIELDS = [
  ['minRequired', 'Min amount required', 'number'],
  ['maxRequired', 'Max amount required', 'number'],
  ['minQuantity', 'Min quantity', 'number'],
  ['maxQuantity', 'Max quantity', 'number'],
  ['minTotal', 'Min order total', 'number'],
  ['maxTotal', 'Max order total', 'number'],
  ['fromDate', 'Production from', 'date'],
  ['toDate', 'Production to', 'date'],
] as const;

export default function OrderFieldFilters({ f, set }: OrderFilters) {
  return FIELDS.map(([key, label, type]) => (
    <div key={key} className="min-w-0">
      <span className={LABEL}>{label}</span>
      <Input aria-label={label} type={type} min={type === 'number' ? '0' : undefined} className="!h-9 !text-xs"
        value={f[key]} onChange={(e) => set({ [key]: e.target.value, page: 1 })} />
    </div>
  ));
}
