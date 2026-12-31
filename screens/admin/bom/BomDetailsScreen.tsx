'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { useCan } from '@/features/auth/hooks/useCan';
import Button from '@/shared/ui/Button';
import Modal from '@/shared/ui/Modal';
import { useMarkMaterialsPurchased } from '@/features/purchase/hooks/useMarkMaterialsPurchased';
import { useProductionOrder } from '@/features/productionOrder/hooks/useProductionOrder';
import { useUpdateOrderStatus } from '@/features/productionOrder/hooks/useUpdateOrderStatus';
import { useGetBillOfMaterialsByOrder } from '@/features/billOfMaterials/hooks/useGetBillOfMaterialsByOrder';
import type { OrderStatus } from '@/features/enums/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, text } from '../orders/format';
import OrderBrief from '../orders/OrderBrief';
import BomForm from './BomForm';
import MaterialsTable from './MaterialsTable';
import MaterialRequestCard from '../funds/MaterialRequestCard';
import { useMaterialRequests } from '@/features/money';

export default function BomDetailsScreen({ id, openAdd = false }: { id: number; openAdd?: boolean }) {
  const { data: order, error } = useProductionOrder(id);
  const bom = useGetBillOfMaterialsByOrder(id);
  const move = useUpdateOrderStatus();
  const can = useCan();
  const [editing, setEditing] = useState(openAdd);
  const [addLine, setAddLine] = useState(openAdd);
  const [confirming, setConfirming] = useState(false);
  const [adding, setAdding] = useState(openAdd);
  const requests = useMaterialRequests(id);
  const { markPurchased, busy } = useMarkMaterialsPurchased(id);

  if (!order || bom.isPending) {
    return <p className="p-10 text-center text-[13px] text-[#5B6475]">{error ? getApiErrorMessage(error) : 'Loading…'}</p>;
  }
  const status = order.orderStatus;
  // The list can be edited until the money is disbursed.
  const canEdit = can('manageBom') && (status === 'BOM_PREPARED' || status === 'BOM_SENT_TO_ACCOUNTANT');
  const advance = (orderStatus: OrderStatus) =>
    move.mutate({ id, body: { orderStatus } }, {
      onSuccess: () => toast.success('Order status updated'),
      onError: (err) => toast.error(getApiErrorMessage(err)),
    });
  const action = (label: string, next: OrderStatus) => (
    <Button size="sm" isLoading={move.isPending} loadingText="Updating" onClick={() => advance(next)}>{label}</Button>
  );

  const purchase = async () => {
    try {
      await markPurchased(bom.data?.items ?? []);
      toast.success('Materials marked as purchased');
      setConfirming(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} space-y-4 p-5`}>
        <OrderBrief order={order} heading="Materials for"
          action={
            can('manageBom') && status === 'BOM_PREPARED' && !editing && bom.data ? action('Send to accountant', 'BOM_SENT_TO_ACCOUNTANT')
              : can('buyMaterials') && status === 'PAYMENT_DISBURSED' && bom.data ? <Button size="sm" onClick={() => setConfirming(true)}>Mark order as purchased</Button>
                : null
          }>
          <p className="mt-1 text-[13px] text-[#5B6475]">Status: {text(status)}</p>
          {status === 'BOM_PREPARED' && order.fundRejectionReason && (
            <p role="alert" className="mt-2 text-[13px] font-semibold text-[#B42318]">Rejected by accountant: {order.fundRejectionReason}</p>
          )}
        </OrderBrief>
      </header>

      {bom.data && editing && canEdit ? (
        <BomForm orderId={id} bom={bom.data} sent={status === 'BOM_SENT_TO_ACCOUNTANT'} addLine={addLine} onDone={() => setEditing(false)} />
      ) : bom.data ? (
        <section className={`${CARD} p-5 text-[13px]`}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="text-[14px] font-bold text-[#14213D]">Bill of materials</h2>
            {canEdit && <Button size="sm" variant="secondary" onClick={() => { setAddLine(false); setEditing(true); }}>Edit</Button>}
          </div>
          <MaterialsTable items={bom.data.items} requests={requests.data ?? []} />
        </section>
      ) : bom.error?.response?.status === 404 ? (
        <BomForm orderId={id} />
      ) : (
        <p role="alert" className={`${CARD} p-5 text-[13px] text-[#B42318]`}>{getApiErrorMessage(bom.error)}</p>
      )}

      {can('manageBom') && bom.data && (status === 'PAYMENT_DISBURSED' || status === 'MATERIALS_PURCHASED' || status === 'PRODUCTION_STARTED') && (
        adding ? <BomForm orderId={id} extra onDone={() => setAdding(false)} />
          : <Button size="sm" variant="secondary" onClick={() => setAdding(true)}>Add materials</Button>
      )}
      {!!requests.data?.length && <h2 className="px-1 pt-2 text-[14px] font-bold text-[#14213D]">Extra requests sent to the accountant</h2>}
      {requests.data?.map((r) => <MaterialRequestCard key={r.id} request={r} canPurchase />)}

      {confirming && (
        <Modal title="Mark order as purchased?" description="Every material on this list will be recorded as bought."
          onClose={() => !busy && setConfirming(false)}
          footer={<>
            <Button variant="secondary" disabled={busy} onClick={() => setConfirming(false)}>Cancel</Button>
            <Button isLoading={busy} loadingText="Saving" onClick={purchase}>Yes, mark as purchased</Button>
          </>}>
          <p className="text-[13px] text-[#5B6475]">This cannot be undone.</p>
        </Modal>
      )}
    </main>
  );
}
