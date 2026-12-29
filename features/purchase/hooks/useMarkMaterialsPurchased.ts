import { useState } from 'react';
import { useCreatePurchase } from './useCreatePurchase';
import { usePurchasesByOrder } from './usePurchasesByOrder';
import { useUpdatePurchase } from './useUpdatePurchase';
import { useUpdateOrderStatus } from '@/features/productionOrder/hooks/useUpdateOrderStatus';
import type { BillOfMaterialsItemResponse } from '@/features/billOfMaterials/types';

/** Records every material on the list as bought, then moves the order to MATERIALS_PURCHASED. */
export function useMarkMaterialsPurchased(orderId: number) {
  const purchases = usePurchasesByOrder(orderId);
  const create = useCreatePurchase();
  const update = useUpdatePurchase();
  const move = useUpdateOrderStatus();
  const [busy, setBusy] = useState(false);

  const markPurchased = async (lines: BillOfMaterialsItemResponse[]) => {
    setBusy(true);
    try {
      // Read the purchases again, so a retry does not add the same material twice.
      const existing = [...((await purchases.refetch({ throwOnError: true })).data ?? [])];
      for (const line of lines) {
        const at = existing.findIndex((p) => p.materialName === line.materialName);
        const purchase = at >= 0 ? existing.splice(at, 1)[0] : await create.mutateAsync({
          productionOrderId: orderId, materialName: line.materialName, quantity: line.quantity,
          unit: line.unit, estimatedCost: line.quantity * (line.estimatedUnitCost ?? 0),
        });
        if (purchase.status !== 'PURCHASED') {
          await update.mutateAsync({
            id: purchase.id,
            body: { status: 'PURCHASED', actualCost: purchase.estimatedCost ?? 0, purchaseDate: new Date().toISOString().slice(0, 10) },
          });
        }
      }
      // Purchases added earlier but no longer matched to a line must be completed too.
      for (const p of existing.filter((x) => x.status !== 'PURCHASED')) {
        await update.mutateAsync({ id: p.id, body: { status: 'PURCHASED' } });
      }
      await move.mutateAsync({ id: orderId, body: { orderStatus: 'MATERIALS_PURCHASED' } });
    } finally {
      setBusy(false);
    }
  };

  return { markPurchased, busy, purchases };
}
