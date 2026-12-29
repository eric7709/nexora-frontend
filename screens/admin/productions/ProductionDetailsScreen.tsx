'use client';
import { useCan } from '@/features/auth/hooks/useCan';
import { canVisit } from '@/features/auth/access';
import { useCurrentStaff } from '@/features/auth/hooks/useCurrentStaff';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { BatchResponse } from '@/features/batch/types';
import { useSearchBatches } from '@/features/batch/hooks/useSearchBatches';
import { useUpdateBatchProduction } from '@/features/batch/hooks/useUpdateBatchProduction';
import { useUpdateBatchStatus } from '@/features/batch/hooks/useUpdateBatchStatus';
import { useProductionOrder } from '@/features/productionOrder/hooks/useProductionOrder';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Modal from '@/shared/ui/Modal';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, money } from '../orders/format';
import OrderBrief from '../orders/OrderBrief';

function producedFor(batches: BatchResponse[], itemId: number) {
  return batches
    .filter((batch) => batch.productionOrderItemId === itemId && batch.status !== 'CANCELLED')
    .reduce((sum, batch) => sum + (batch.numberProduced ?? 0), 0);
}

export default function ProductionDetailsScreen({ id }: { id: number }) {
  const can = useCan();
  const role = useCurrentStaff().data?.role;
  const seesWorkOrders = !!role && canVisit(role, '/work-orders');
  const router = useRouter();
  const order = useProductionOrder(id);
  const batchesQuery = useSearchBatches({ productionOrderId: id, limit: 200, sortBy: 'id', sortDirection: 'asc' });
  const updateProduction = useUpdateBatchProduction();
  const updateStatus = useUpdateBatchStatus();
  const [values, setValues] = useState<Record<number, string>>({});
  const [confirming, setConfirming] = useState(false);
  const [starting, setStarting] = useState(false);
  const [completing, setCompleting] = useState(false);
  const batches = batchesQuery.data?.content ?? [];
  const activeBatches = useMemo(() => batches.filter((batch) => batch.status !== 'CANCELLED'), [batches]);
  const created = activeBatches.filter((batch) => batch.status === 'CREATED');
  const inProduction = activeBatches.filter((batch) => batch.status === 'IN_PRODUCTION');
  const completed = activeBatches.filter((batch) => batch.status === 'COMPLETED');
  const allCompleted = activeBatches.length > 0 && completed.length === activeBatches.length;

  useEffect(() => {
    if (!batchesQuery.data || !order.data) return;
    setValues(Object.fromEntries(order.data.items.map((item) => [
      item.id,
      String(producedFor(batchesQuery.data.content, item.id)),
    ])));
  }, [batchesQuery.data, order.data]);

  const startProduction = async () => {
    setStarting(true);
    try {
      await Promise.all(created.map((batch) =>
        updateStatus.mutateAsync({ id: batch.id, body: { status: 'IN_PRODUCTION' } })));
      toast.success(created.length === 1 ? 'Production started' : 'Production started for all batches');
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setStarting(false);
    }
  };

  const saveQuantities = async () => {
    if (!order.data) return false;
    if (created.length) {
      toast.error('Start production before recording quantities.');
      return false;
    }

    try {
      for (const item of order.data.items) {
        const related = activeBatches.filter((batch) => batch.productionOrderItemId === item.id);
        if (!related.length) continue;

        const entered = values[item.id];
        if (entered !== undefined && entered.trim() === '') {
          toast.error(`Enter the number produced for ${item.productName}.`);
          return false;
        }
        const target = Number(entered ?? producedFor(batches, item.id));
        const alreadyCompleted = related
          .filter((batch) => batch.status === 'COMPLETED')
          .reduce((sum, batch) => sum + (batch.numberProduced ?? 0), 0);
        const planned = related.reduce((sum, batch) => sum + batch.quantity, 0);
        if (!Number.isFinite(target) || target < alreadyCompleted || target > planned) {
          toast.error(`Enter a produced quantity between ${alreadyCompleted} and ${planned} for ${item.productName}.`);
          return false;
        }

        let remaining = target - alreadyCompleted;
        for (const batch of related.filter((entry) => entry.status === 'IN_PRODUCTION')) {
          const next = Math.min(batch.quantity, remaining);
          remaining -= next;
          if ((batch.numberProduced ?? 0) !== next) {
            await updateProduction.mutateAsync({ id: batch.id, body: { numberProduced: next } });
          }
        }
        if (remaining > 0) {
          toast.error(`The produced quantity exceeds the available production runs for ${item.productName}.`);
          return false;
        }
      }
      toast.success('Production quantities saved');
      return true;
    } catch (error) {
      toast.error(getApiErrorMessage(error));
      return false;
    }
  };

  const completeProduction = async () => {
    if (!activeBatches.length || created.length || !inProduction.length) {
      toast.error('Start production for all batches before completing this order.');
      return;
    }
    const itemWithoutRun = order.data?.items.find((item) =>
      !activeBatches.some((batch) => batch.productionOrderItemId === item.id));
    if (itemWithoutRun) {
      toast.error(`Create a production run for ${itemWithoutRun.productName} before completing this order.`);
      return;
    }
    const missing = inProduction.find((batch) => (batch.numberProduced ?? 0) <= 0);
    if (missing) {
      toast.error(`Record a produced quantity for ${missing.productName} before completing production.`);
      return;
    }

    setCompleting(true);
    try {
      await Promise.all(inProduction.map((batch) =>
        updateStatus.mutateAsync({ id: batch.id, body: { status: 'COMPLETED' } })));
      toast.success('Production completed for this order');
      setConfirming(false);
      router.refresh();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setCompleting(false);
    }
  };

  if (!order.data || !batchesQuery.data) {
    const error = order.error ?? batchesQuery.error;
    return <main className="p-3 lg:p-4"><p role={error ? 'alert' : undefined} className={`${CARD} p-10 text-center text-[13px] text-[#5B6475]`}>
      {error ? getApiErrorMessage(error) : 'Loading production…'}
    </p></main>;
  }

  const canRecord = activeBatches.length > 0 && created.length === 0 && inProduction.length > 0;

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} flex flex-wrap items-center justify-between gap-3 p-5`}>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]">Production order</p>
          <h1 className="mt-1 text-[24px] font-extrabold tracking-tight text-[#14213D]">Order #{order.data.id}</h1>
          <p className="mt-1 text-[13px] text-[#5B6475]">{order.data.customerName}</p>
        </div>
        <Link href="/productions" className="text-[13px] font-semibold text-[#2F5BEA] hover:underline">Back to productions</Link>
      </header>

      <section className={`${CARD} p-5`}>
        <OrderBrief order={order.data} heading="Production details for" />
      </section>

      <section className={`${CARD} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E9F0] p-5">
          <div>
            <h2 className="text-[16px] font-bold text-[#14213D]">Production</h2>
            <p className="mt-1 text-[12px] text-[#5B6475]">Record quantities for the order as a whole, not batch by batch.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {can('runProduction') && created.length > 0 && (
              <Button size="sm" disabled={starting || completing || updateStatus.isPending} isLoading={starting} loadingText="Starting" onClick={startProduction}>
                Start production
              </Button>
            )}
            {allCompleted ? (
              <span className="rounded-lg bg-[#ECFDF3] px-3 py-2 text-[12px] font-bold text-[#067647]">Production completed</span>
            ) : can('runProduction') && inProduction.length > 0 && created.length === 0 ? (
              <Button size="sm" disabled={completing || starting || updateProduction.isPending || updateStatus.isPending} onClick={() => setConfirming(true)}>Complete production</Button>
            ) : null}
          </div>
        </div>
        {order.data.items.some((item) => !activeBatches.some((batch) => batch.productionOrderItemId === item.id)) && (
          <p className="border-b border-[#EDF0F5] bg-[#FFFAEB] px-5 py-3 text-[12px] text-[#B54708]">
            This order needs a production run.
            {seesWorkOrders && <> <Link href="/work-orders" className="font-semibold underline">Open work orders</Link>.</>}
          </p>
        )}
        {canRecord && can('runProduction') && (
          <form noValidate className="flex flex-col gap-3 border-b border-[#E6E9F0] p-5 sm:flex-row sm:items-end"
            onSubmit={(event) => { event.preventDefault(); void saveQuantities(); }}>
            <div className="min-w-0 flex-1 space-y-3">
              {order.data.items.map((item) => {
                const related = activeBatches.filter((batch) => batch.productionOrderItemId === item.id);
                if (!related.length) return null;
                const planned = related.reduce((sum, batch) => sum + batch.quantity, 0);
                return (
                  <Input key={item.id} label={`Number produced for ${item.productName} (of ${planned.toLocaleString('en-NG')})`}
                    type="number" min="0" max={planned} step="any" className="!h-10 !text-[13px]"
                    value={values[item.id] ?? String(producedFor(batches, item.id))}
                    onChange={(event) => setValues((current) => ({ ...current, [item.id]: event.target.value }))} />
                );
              })}
            </div>
            <Button type="submit" className="!h-10 shrink-0 !text-xs" disabled={starting || completing} isLoading={updateProduction.isPending} loadingText="Saving">
              Save quantities
            </Button>
          </form>
        )}
        {!batches.length ? (
          <div className="p-8 text-center text-[13px] text-[#5B6475]">
            <p>No production runs have been created for this order.</p>
            {seesWorkOrders && <Link href="/work-orders" className="mt-2 inline-block font-semibold text-[#2F5BEA] hover:underline">Open work orders</Link>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[13px]">
              <thead className="border-b border-[#E6E9F0] bg-[#F8F9FA] text-[10px] uppercase tracking-wider text-[#8A94A6]">
                <tr>
                  {['Product', 'Customer', 'Ordered', 'Amount', 'Produced', 'Status'].map((heading) => (
                    <th key={heading} className="px-5 py-3 font-bold">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF0F5]">
                {order.data.items.map((item) => {
                  const related = activeBatches.filter((batch) => batch.productionOrderItemId === item.id);
                  const planned = related.reduce((sum, batch) => sum + batch.quantity, 0);
                  const itemBatches = batches.filter((batch) => batch.productionOrderItemId === item.id);
                  const itemStatus = !itemBatches.length ? 'No run' : itemBatches.every((batch) => batch.status === 'CANCELLED') ? 'Cancelled'
                    : itemBatches.every((batch) => batch.status === 'COMPLETED' || batch.status === 'CANCELLED') ? 'Completed'
                      : itemBatches.some((batch) => batch.status === 'IN_PRODUCTION') ? 'In production' : 'Not started';
                  return (
                    <tr key={item.id}>
                      <td className="px-5 py-3 font-semibold text-[#14213D]">{item.productName}</td>
                      <td className="px-5 py-3">{order.data.customerName}</td>
                      <td className="px-5 py-3">{item.quantity.toLocaleString('en-NG')}</td>
                      <td className="px-5 py-3">{money(item.lineTotal)}</td>
                      <td className="px-5 py-3">
                        {producedFor(batches, item.id).toLocaleString('en-NG')} of {planned.toLocaleString('en-NG')}
                      </td>
                      <td className="px-5 py-3 text-[#5B6475]">{itemStatus}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {confirming && (
        <Modal title="Complete this production?" description="This will complete all active batches in the order." onClose={() => setConfirming(false)}
          footer={<>
            <Button variant="secondary" disabled={completing} onClick={() => setConfirming(false)}>Cancel</Button>
            <Button disabled={completing || updateProduction.isPending || updateStatus.isPending} isLoading={completing} loadingText="Completing" onClick={completeProduction}>Yes, complete production</Button>
          </>}>
          <p className="text-[13px] text-[#5B6475]">
            Confirm that production for order #{order.data.id} is finished. Make sure you have saved the produced quantities for this order.
          </p>
        </Modal>
      )}
    </main>
  );
}
