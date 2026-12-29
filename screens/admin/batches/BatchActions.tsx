'use client';
import { useCan } from '@/features/auth/hooks/useCan';
import { useState } from 'react';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import { useUpdateBatchProduction } from '@/features/batch/hooks/useUpdateBatchProduction';
import { useUpdateBatchStatus } from '@/features/batch/hooks/useUpdateBatchStatus';
import type { BatchResponse } from '@/features/batch/types';
import type { BatchStatus, OrderStatus } from '@/features/enums/types';
import { useProductionOrder } from '@/features/productionOrder/hooks/useProductionOrder';
import { getApiErrorMessage, type ApiError } from '@/shared/utils/apiError';
import { CARD } from '../orders/format';

// Order statuses from the moment the money is disbursed.
const DISBURSED_OR_LATER: OrderStatus[] = [
  'PAYMENT_DISBURSED', 'MATERIALS_PURCHASED', 'PRODUCTION_STARTED', 'PRODUCTION_COMPLETED',
  'PRODUCTS_DISPATCHED', 'PRODUCTS_PARTIALLY_DELIVERED', 'PRODUCTS_DELIVERED',
];

export default function BatchActions({ batch }: { batch: BatchResponse }) {
  const can = useCan();
  const [produced, setProduced] = useState('');
  const status = useUpdateBatchStatus();
  const production = useUpdateBatchProduction();
  const busy = status.isPending || production.isPending;
  const orderStatus = useProductionOrder(batch.productionOrderId).data?.orderStatus;
  const canCancel = !!orderStatus && DISBURSED_OR_LATER.includes(orderStatus);
  const canStart = batch.status === 'CREATED' && orderStatus === 'MATERIALS_PURCHASED';

  if (batch.status === 'COMPLETED' || batch.status === 'CANCELLED') return null;
  // Don't leave an empty card when a new batch has no action yet.
  if (batch.status === 'CREATED' && !canCancel && !canStart) return null;

  const done = (message: string) => ({
    onSuccess: () => { toast.success(message); setProduced(''); },
    onError: (error: ApiError) => toast.error(getApiErrorMessage(error)),
  });
  const move = (next: BatchStatus, message: string) =>
    status.mutate({ id: batch.id, body: { status: next } }, done(message));
  const record = () => {
    if (produced === '' || Number(produced) < 0) return void toast.error('Enter the number produced.');
    production.mutate({ id: batch.id, body: { numberProduced: Number(produced) } }, done('Number produced saved'));
  };

  return (
    <section className={`${CARD} flex flex-wrap items-end justify-between gap-3 p-5`}>
      {batch.status === 'IN_PRODUCTION' ? (
        <div className="flex items-end gap-2">
          <Input label="Number produced" type="number" min="0" className="!h-9 !text-[13px]"
            value={produced} onChange={(e) => setProduced(e.target.value)} />
          {can('runProduction') && (<Button size="sm" variant="secondary" disabled={busy} onClick={record}>Save</Button>)}
        </div>
      ) : <span />}
      <div className="flex gap-2">
        {canCancel && (
          can('cancelBatch') && (<Button size="sm" variant="secondary" disabled={busy} onClick={() => move('CANCELLED', 'Batch cancelled')}>
            Cancel batch
          </Button>)
        )}
        {canStart && (
          can('runProduction') && (<Button size="sm" disabled={busy} onClick={() => move('IN_PRODUCTION', 'Production started')}>
            Start production
          </Button>)
        )}
        {batch.status === 'IN_PRODUCTION' && (
          can('runProduction') && (<Button size="sm" disabled={busy} onClick={() => move('COMPLETED', 'Batch completed')}>
            Mark completed
          </Button>)
        )}
      </div>
    </section>
  );
}
