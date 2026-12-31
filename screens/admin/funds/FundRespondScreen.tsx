'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import { useProductionOrder } from '@/features/productionOrder/hooks/useProductionOrder';
import { useUpdateOrderStatus } from '@/features/productionOrder/hooks/useUpdateOrderStatus';
import { useGetBillOfMaterialsByOrder } from '@/features/billOfMaterials/hooks/useGetBillOfMaterialsByOrder';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { useMaterialRequests } from '@/features/money';
import MaterialRequestCard from './MaterialRequestCard';
import RejectFundsModal from './RejectFundsModal';
import OrderBrief from '../orders/OrderBrief';
import ReceiptUpload from '../orders/ReceiptUpload';
import { CARD, money } from '../orders/format';

function isImageUrl(value: string) {
  if (value.startsWith('data:image/')) return true;
  try {
    return /\.(avif|gif|jpe?g|png|svg|webp)$/i.test(new URL(value).pathname);
  } catch {
    return false;
  }
}

export default function FundRespondScreen({ id }: { id: number }) {
  const router = useRouter();
  const { data: order, error } = useProductionOrder(id);
  const bom = useGetBillOfMaterialsByOrder(id);
  const release = useUpdateOrderStatus();
  const requests = useMaterialRequests(id);
  const [receipt, setReceipt] = useState('');
  const [uploading, setUploading] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  if (!order || !bom.data) {
    const failure = error ?? bom.error;
    return <p className="p-10 text-center text-[13px] text-[#5B6475]">{failure ? getApiErrorMessage(failure) : 'Loading…'}</p>;
  }
  const needed = bom.data.items.reduce((sum, i) => sum + i.quantity * (i.estimatedUnitCost ?? 0), 0);
  const send = () =>
    release.mutate({ id, body: { orderStatus: 'PAYMENT_DISBURSED', fundReceiptUrl: receipt } }, {
      onSuccess: () => { toast.success('Funds released'); router.push('/funds'); },
      onError: (err) => toast.error(getApiErrorMessage(err)),
    });

  const receiptUrl = receipt || order.fundReceiptUrl;

  return (
    <main className="min-h-full w-full space-y-4 p-3 lg:p-5">
      <section className={`${CARD} p-5 text-[13px]`}>
        <OrderBrief order={order} heading="Funds for" showPaymentSummary={false}>
          <dl className="mt-2 space-y-1 text-[13px] text-[#5B6475]">
            {[['Amount paid', money(order.amountPaid)], ['Balance', money(order.balance)]].map(([label, amount]) => (
              <div key={label} className="flex gap-1">
                <dt>{label}:</dt>
                <dd className="font-semibold text-[#14213D]">{amount}</dd>
              </div>
            ))}
          </dl>
          {order.fundReceiptUrl && (
            <span className="mt-3 inline-flex rounded-full bg-[#ECFDF3] px-3 py-1 text-[11px] font-bold text-[#067647]">
              Payment disbursed
            </span>
          )}
        </OrderBrief>
      </section>

      <section className={`${CARD} overflow-hidden p-5`}>
        <div className="mb-4">
          <h2 className="text-[16px] font-bold text-[#14213D]">Main request: materials to buy</h2>
          <p className="mt-1 text-[12px] text-[#667085]">Estimated quantities and costs for this order.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] table-fixed text-left text-[13px]">
            <colgroup>
              <col className="w-[32%]" />
              <col className="w-[16%]" />
              <col className="w-[14%]" />
              <col className="w-[18%]" />
              <col className="w-[20%]" />
            </colgroup>
            <thead className="text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]">
              <tr>
                <th className="border-b border-[#EDF0F5] px-3 py-3 text-left">Material</th>
                <th className="border-b border-[#EDF0F5] px-3 py-3 text-right">Quantity</th>
                <th className="border-b border-[#EDF0F5] px-3 py-3 text-left">Unit</th>
                <th className="border-b border-[#EDF0F5] px-3 py-3 text-right">Unit price</th>
                <th className="border-b border-[#EDF0F5] px-3 py-3 text-right">Line total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F5]">
              {bom.data.items.map((item) => (
                <tr key={item.id}>
                  <td className="break-words px-3 py-3 text-left font-semibold text-[#14213D]">{item.materialName}</td>
                  <td className="px-3 py-3 text-right text-[#344054]">{item.quantity.toLocaleString('en-NG')}</td>
                  <td className="px-3 py-3 text-left text-[#344054]">{item.unit}</td>
                  <td className="px-3 py-3 text-right text-[#344054]">{money(item.estimatedUnitCost ?? 0)}</td>
                  <td className="px-3 py-3 text-right font-semibold text-[#14213D]">
                    {money(item.quantity * (item.estimatedUnitCost ?? 0))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#EDF0F5] pt-4">
          <span className="text-[13px] font-semibold text-[#5B6475]">Amount required</span>
          <span className="text-[18px] font-extrabold text-[#14213D]">{money(needed)}</span>
        </div>
      </section>
      {[...(requests.data ?? [])].sort((a, b) => a.id - b.id).map((r) => <MaterialRequestCard key={r.id} request={r} canRespond />)}
      {requests.error && <p role="alert" className={`${CARD} p-5 text-[13px] text-[#B42318]`}>{getApiErrorMessage(requests.error)}</p>}
      {order.orderStatus === 'BOM_SENT_TO_ACCOUNTANT' ? (
        <section className={`${CARD} space-y-3 p-5 text-[13px]`}>
            <p className="text-[#5B6475]">Transfer the money, upload the receipt, then confirm.</p>
            <ReceiptUpload label="Transfer receipt (required)" value={receipt} onChange={setReceipt} onBusyChange={setUploading} />
            <Button fullWidth disabled={!receipt || uploading} isLoading={release.isPending} loadingText="Sending" onClick={send}>
              Confirm money sent
            </Button>
            <Button variant="danger" fullWidth disabled={release.isPending || uploading} onClick={() => setRejecting(true)}>
              Reject
            </Button>
        </section>
      ) : !order.fundReceiptUrl ? (
        <section className={`${CARD} p-5 text-[13px]`}>
          {order.orderStatus === 'BOM_PREPARED' && order.fundRejectionReason ? (
            <p className="text-[#B42318]">Rejected: {order.fundRejectionReason}. Waiting for the production manager to send it again.</p>
          ) : (
            <p className="text-[#5B6475]">This order is not waiting for funds.</p>
          )}
        </section>
      ) : null}
      {receiptUrl && (
        <section className={`${CARD} p-5`}>
          <div className="mb-4 pb-1">
            <h2 className="text-[14px] font-bold text-[#14213D]">Transfer receipt</h2>
            <p className="mt-1 text-[12px] text-[#667085]">Uploaded receipt for this funds transfer.</p>
          </div>
          <div className="flex min-h-32 justify-center rounded-xl bg-[#F8F9FC] p-4">
            {isImageUrl(receiptUrl) ? (
              <a href={receiptUrl} target="_blank" rel="noreferrer" className="flex flex-col items-center" aria-label="Open transfer receipt in a new tab">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={receiptUrl} alt="Uploaded transfer receipt" className="max-h-[360px] max-w-full rounded-lg object-contain" />
                <span className="mt-3 text-[12px] font-semibold text-[#2F5BEA] hover:underline">Open image in a new tab</span>
              </a>
            ) : (
              <a href={receiptUrl} target="_blank" rel="noreferrer" className="self-center font-semibold text-[#2F5BEA] hover:underline">
                Open transfer receipt
              </a>
            )}
          </div>
        </section>
      )}
      {rejecting && <RejectFundsModal id={id} onClose={() => setRejecting(false)} />}
    </main>
  );
}
