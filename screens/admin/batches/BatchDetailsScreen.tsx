'use client';
import { useBatch } from '@/features/batch/hooks/useBatch';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD } from '../orders/format';
import { day } from '../work-orders/format';
import BatchStatusBadge from './BatchStatusBadge';
import BatchActions from './BatchActions';

export default function BatchDetailsScreen({ id }: { id: number }) {
  const { data: batch, error, isPending } = useBatch(id);

  if (!batch) {
    return (
      <main className="p-3 lg:p-4">
        <p className={`${CARD} p-10 text-center text-[13px] text-[#5B6475]`}>
          {isPending ? 'Loading batch…' : getApiErrorMessage(error)}
        </p>
      </main>
    );
  }

  const details = [
    ['Order', `#${batch.productionOrderId}`],
    ['Product', batch.productName],
    ['Produced', `${batch.numberProduced ?? 0} of ${batch.quantity}`],
    ['Start date', batch.productionStartDate ? day(batch.productionStartDate) : 'Not set'],
    ['End date', batch.productionEndDate ? day(batch.productionEndDate) : 'Not set'],
  ];

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} flex flex-wrap items-center gap-2.5 p-5`}>
        <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">{batch.batchNumber}</h1>
        <BatchStatusBadge status={batch.status} />
      </header>
      <dl className={`${CARD} grid grid-cols-2 gap-4 p-5 lg:grid-cols-3`}>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]">{label}</dt>
            <dd className="mt-0.5 text-[14px] font-semibold text-[#14213D]">{value}</dd>
          </div>
        ))}
      </dl>
      <BatchActions batch={batch} />
    </main>
  );
}
