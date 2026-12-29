'use client';
import Link from 'next/link';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import { useGetBillOfMaterialsByOrder } from '@/features/billOfMaterials/hooks/useGetBillOfMaterialsByOrder';
import { useUpdateOrderStatus } from '@/features/productionOrder/hooks/useUpdateOrderStatus';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, money } from '../orders/format';

export default function FundRequest({ order }: { order: ProductionOrderResponseDTO }) {
  const bom = useGetBillOfMaterialsByOrder(order.id);
  const release = useUpdateOrderStatus();
  const items = bom.data?.items ?? [];
  const needed = items.reduce((sum, i) => sum + i.quantity * (i.estimatedUnitCost ?? 0), 0);

  return (
    <section className={`${CARD} flex flex-wrap items-center justify-between gap-4 p-5 text-[13px]`}>
      <div className="min-w-0">
        <h2 className="text-[15px] font-bold text-[#14213D]">
          Order #{order.id} · {[...new Set(order.items.map((i) => i.productName))].join(', ')}
        </h2>
        <p className="mt-1 text-[#5B6475]">
          {bom.data ? items.map((i) => `${i.materialName} (${i.quantity} ${i.unit})`).join(', ') : bom.isError ? getApiErrorMessage(bom.error) : 'Loading materials…'}
        </p>
        <p className="mt-1 text-[#5B6475]">Customer has paid {money(order.amountPaid)} of {money(order.total)}.</p>
        <Link href={`/bom/${order.id}`} className="mt-1 inline-block font-semibold text-[#2F5BEA] hover:underline">
          View bill of materials
        </Link>
      </div>
      <div className="flex items-center gap-4">
        <p className="text-right">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]">Amount needed</span>
          <span className="text-[20px] font-extrabold text-[#14213D]">{bom.data ? money(needed) : '…'}</span>
        </p>
        <Button size="sm" disabled={!bom.data} isLoading={release.isPending} loadingText="Releasing"
          onClick={() => release.mutate({ id: order.id, body: { orderStatus: 'PAYMENT_DISBURSED' } }, {
            onSuccess: () => toast.success('Funds released'),
            onError: (error) => toast.error(getApiErrorMessage(error)),
          })}>
          Release funds
        </Button>
      </div>
    </section>
  );
}
