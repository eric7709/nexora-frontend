'use client';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import { useCan } from '@/features/auth/hooks/useCan';
import { useCreatePurchase } from '@/features/purchase/hooks/useCreatePurchase';
import { usePurchasesByOrder } from '@/features/purchase/hooks/usePurchasesByOrder';
import { useUpdatePurchase } from '@/features/purchase/hooks/useUpdatePurchase';
import type { BillOfMaterialsItemResponse } from '@/features/billOfMaterials/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, money, text } from '../orders/format';

export default function Purchases({ orderId, items }: { orderId: number; items: BillOfMaterialsItemResponse[] }) {
  const purchases = usePurchasesByOrder(orderId);
  const create = useCreatePurchase();
  const update = useUpdatePurchase();
  const can = useCan();
  const rows = purchases.data ?? [];
  const missing = items.filter((i) => !rows.some((p) => p.materialName === i.materialName));
  const fail = (error: unknown) => toast.error(getApiErrorMessage(error));

  const addAll = async () => {
    try {
      for (const i of missing) {
        await create.mutateAsync({
          productionOrderId: orderId, materialName: i.materialName, quantity: i.quantity,
          unit: i.unit, estimatedCost: i.quantity * (i.estimatedUnitCost ?? 0),
        });
      }
    } catch (error) {
      fail(error);
    }
  };

  return (
    <section className={`${CARD} p-5 text-[13px]`}>
      <div className="flex justify-between gap-3">
        <h2 className="text-[14px] font-bold text-[#14213D]">Purchases</h2>
        {purchases.data && missing.length > 0 && (
          <Button size="sm" variant="secondary" isLoading={create.isPending} loadingText="Adding" onClick={addAll}>
            Add materials to buy
          </Button>
        )}
      </div>
      <ul className="divide-y divide-[#EDF0F5]">
        {rows.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span className="font-semibold">{p.materialName}</span>
            <span className="text-[#5B6475]">{money(p.estimatedCost ?? 0)} · {text(p.status)}</span>
            {can('buyMaterials') && p.status !== 'PURCHASED' && (
              <Button size="sm" disabled={update.isPending}
                onClick={() => update.mutate({
                  id: p.id,
                  // Supplier and final price are not captured yet, so the estimate is recorded.
                  body: { status: 'PURCHASED', supplierName: '', actualCost: p.estimatedCost ?? 0, purchaseDate: new Date().toISOString().slice(0, 10) },
                }, { onError: fail })}>
                Mark purchased
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
