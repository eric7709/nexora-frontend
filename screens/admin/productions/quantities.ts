import { toast } from 'sonner';
import type { BatchResponse } from '@/features/batch/types';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';

export function producedFor(batches: BatchResponse[], itemId: number) {
  return batches
    .filter((batch) => batch.productionOrderItemId === itemId && batch.status !== 'CANCELLED')
    .reduce((sum, batch) => sum + (batch.numberProduced ?? 0), 0);
}

/** Spreads each product's produced total across its batches. Returns true when everything saved. */
export async function saveQuantities(
  items: ProductionOrderResponseDTO['items'],
  batches: BatchResponse[],
  values: Record<number, string>,
  update: (input: { id: number; body: { numberProduced: number } }) => Promise<unknown>,
) {
  const activeBatches = batches.filter((batch) => batch.status !== 'CANCELLED');
  if (activeBatches.some((batch) => batch.status === 'CREATED')) {
    toast.error('Start production before recording quantities.');
    return false;
  }

  try {
    for (const item of items) {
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
          await update({ id: batch.id, body: { numberProduced: next } });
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
}
