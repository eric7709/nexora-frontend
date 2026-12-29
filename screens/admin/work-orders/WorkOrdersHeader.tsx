import { Plus } from 'lucide-react';
import Button from '@/shared/ui/Button';
import { CARD } from '../orders/format';

export default function WorkOrdersHeader({ total, onCreate }: { total?: number; onCreate: () => void }) {
  return (
    <header className={`${CARD} flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center`}>
      <div>
        <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Work orders</h1>
        <p className="mt-1 text-[13px] text-[#5B6475]">
          Your orders and where each one is in production{total !== undefined && ` (${total} orders)`}.
        </p>
      </div>
      <Button size="sm" className="!rounded-lg" leftIcon={<Plus size={14} />} onClick={onCreate}>
        New work order
      </Button>
    </header>
  );
}
