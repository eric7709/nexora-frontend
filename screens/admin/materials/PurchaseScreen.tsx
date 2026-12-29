'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useCan } from '@/features/auth/hooks/useCan';
import Button from '@/shared/ui/Button';
import { useProductionOrder } from '@/features/productionOrder/hooks/useProductionOrder';
import { useGetBillOfMaterialsByOrder } from '@/features/billOfMaterials/hooks/useGetBillOfMaterialsByOrder';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { useMarkMaterialsPurchased } from '@/features/purchase/hooks/useMarkMaterialsPurchased';
import { useMaterialRequests } from '@/features/money';
import MaterialRequestCard from '../funds/MaterialRequestCard';
import OrderBrief from '../orders/OrderBrief';
import { CARD, money , reached } from '../orders/format';

export default function PurchaseScreen({ id }: { id: number }) {
  const router = useRouter();
  const order = useProductionOrder(id);
  const bom = useGetBillOfMaterialsByOrder(id);
  const { markPurchased, busy, purchases } = useMarkMaterialsPurchased(id);
  const can = useCan();
  const [checked, setChecked] = useState(false);
  const requests = useMaterialRequests(id);

  if (!order.data || !bom.data || !purchases.data) {
    const error = order.error ?? bom.error ?? purchases.error;
    return <p className="p-10 text-center text-[13px] text-[#5B6475]">{error ? getApiErrorMessage(error) : 'Loading…'}</p>;
  }
  const { orderStatus, fundReceiptUrl } = order.data;
  const lines = bom.data.items;
  const total = lines.reduce((sum, l) => sum + l.quantity * (l.estimatedUnitCost ?? 0), 0);

  const confirm = async () => {
    try {
      await markPurchased(lines);
      toast.success('Materials marked as purchased');
      router.push('/materials');
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <main className="w-full space-y-3 p-3 lg:p-4">
      <section className={`${CARD} p-5 text-[13px]`}>
        <OrderBrief order={order.data} heading="Confirm purchase for" />
        <h2 className="mt-6 text-[14px] font-bold text-[#14213D]">Materials to buy</h2>
        <ul className="my-4 divide-y divide-[#EDF0F5]">
          {lines.map((l) => (
            <li key={l.id} className="flex justify-between gap-3 py-2">
              <span>{l.materialName} ({l.quantity} {l.unit})</span>
              <span>{money(l.quantity * (l.estimatedUnitCost ?? 0))}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between text-[16px] font-extrabold text-[#14213D]">
          <span>Estimated total</span><span>{money(total)}</span>
        </p>
        {fundReceiptUrl && (
          <a href={fundReceiptUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block font-semibold text-[#2F5BEA] hover:underline">
            Open the accountant’s receipt
          </a>
        )}
      </section>
      <section className={`${CARD} space-y-3 p-5 text-[13px]`}>
        {orderStatus === 'PAYMENT_DISBURSED' && can('buyMaterials') ? (
          <>
            <label className="flex items-start gap-2 text-[#14213D]">
              <input type="checkbox" className="mt-1" checked={checked} disabled={busy} onChange={(e) => setChecked(e.target.checked)} />
              I have checked the list and bought all of these materials. This cannot be undone.
            </label>
            <Button fullWidth disabled={!checked} isLoading={busy} loadingText="Saving" onClick={confirm}>
              Confirm purchase
            </Button>
          </>
        ) : (
          <p className="text-[#5B6475]">
            {reached(orderStatus, 'MATERIALS_PURCHASED') ? 'These materials have been purchased.'
              : orderStatus === 'PAYMENT_DISBURSED' ? 'Waiting for Procurement to buy these materials.'
              : 'Funds have not been released for this order yet.'}
          </p>
        )}
      </section>
      {requests.data?.filter((r) => r.status === 'PAID').map((r) => <MaterialRequestCard key={r.id} request={r} canPurchase />)}
      {requests.error && <p role="alert" className={`${CARD} p-5 text-[13px] text-[#B42318]`}>{getApiErrorMessage(requests.error)}</p>}
    </main>
  );
}
