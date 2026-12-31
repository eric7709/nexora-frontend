'use client';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useCan } from '@/features/auth/hooks/useCan';
import { useSearchBatches } from '@/features/batch/hooks/useSearchBatches';
import { useUpdateBatchProduction } from '@/features/batch/hooks/useUpdateBatchProduction';
import { useUpdateBatchStatus } from '@/features/batch/hooks/useUpdateBatchStatus';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Modal from '@/shared/ui/Modal';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { producedFor, saveQuantities } from './quantities';
import { ACTION_WIDTH } from '../orders/format';

export default function ProductionRowActions({ order }: { order: ProductionOrderResponseDTO }) {
  const can = useCan();
  const query = useSearchBatches({ productionOrderId: order.id, limit: 200, sortBy: 'id', sortDirection: 'asc' });
  const updateProduction = useUpdateBatchProduction();
  const updateStatus = useUpdateBatchStatus();
  const [open, setOpen] = useState(false);
  const [starting, setStarting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState<Record<number, string>>({});

  // keepPreviousData: ignore anything that belongs to another order.
  const batches = (query.data?.content ?? []).filter((batch) => batch.productionOrderId === order.id);
  const created = batches.filter((batch) => batch.status === 'CREATED');
  const inProduction = batches.filter((batch) => batch.status === 'IN_PRODUCTION');

  if (!can('runProduction') || (!created.length && !inProduction.length)) {
    return <span className="text-[#8A94A6]">—</span>;
  }

  const start = async () => {
    setStarting(true);
    try {
      await Promise.all(created.map((batch) =>
        updateStatus.mutateAsync({ id: batch.id, body: { status: 'IN_PRODUCTION' } })));
      toast.success(`Production started for order #${order.id}`);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setStarting(false);
    }
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const saved = await saveQuantities(order.items, batches, values, updateProduction.mutateAsync);
    setSaving(false);
    if (saved) setOpen(false);
  };

  const form = `quantities-${order.id}`;

  return (
    // Clicks in here (including the modal) must not open the row.
    <div onClick={(event) => event.stopPropagation()}>
      {created.length ? (
        <Button size="sm" variant="success" className={ACTION_WIDTH} isLoading={starting} loadingText="Starting" disabled={starting} onClick={start}>
          Start production
        </Button>
      ) : (
        <Button size="sm" className={ACTION_WIDTH} onClick={() => { setValues({}); setOpen(true); }}>
          Update quantity
        </Button>
      )}
      {open && (
        <Modal title="Update quantity" description={`Order #${order.id} · ${order.customerName}`} onClose={() => !saving && setOpen(false)}
          footer={<>
            <Button variant="secondary" disabled={saving} onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form={form} disabled={saving} isLoading={saving} loadingText="Saving">Save quantities</Button>
          </>}>
          <form id={form} noValidate onSubmit={save} className="space-y-3">
            {order.items.map((item) => {
              const related = batches.filter((batch) => batch.productionOrderItemId === item.id && batch.status !== 'CANCELLED');
              if (!related.length) return null;
              const planned = related.reduce((sum, batch) => sum + batch.quantity, 0);
              return (
                <Input key={item.id} label={`Number produced for ${item.productName} (of ${planned.toLocaleString('en-NG')})`}
                  type="number" min="0" max={planned} step="any"
                  value={values[item.id] ?? String(producedFor(batches, item.id))}
                  onChange={(event) => setValues((current) => ({ ...current, [item.id]: event.target.value }))} />
              );
            })}
          </form>
        </Modal>
      )}
    </div>
  );
}
