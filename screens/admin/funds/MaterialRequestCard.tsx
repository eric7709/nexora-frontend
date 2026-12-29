'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { useRespondMaterialRequest, useMarkRequestPurchased, type MaterialRequest } from '@/features/money';
import Button from '@/shared/ui/Button';
import { useCan } from '@/features/auth/hooks/useCan';
import Modal from '@/shared/ui/Modal';
import Input from '@/shared/ui/Input';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import ReceiptUpload from '../orders/ReceiptUpload';
import { CARD, money, text } from '../orders/format';

/** One request for additional materials. With `canRespond`, the accountant can pay or reject it. */
export default function MaterialRequestCard({ request, canRespond, canPurchase }: { request: MaterialRequest; canRespond?: boolean; canPurchase?: boolean }) {
  const respond = useRespondMaterialRequest();
  const [receipt, setReceipt] = useState('');
  const [reason, setReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const buy = useMarkRequestPurchased();
  const can = useCan();
  const [confirming, setConfirming] = useState(false);
  const purchase = () => buy.mutate(request.id, {
    onSuccess: () => { toast.success('Extra materials marked as purchased'); setConfirming(false); },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });

  const answer = (approve: boolean) => {
    if (!approve && !reason.trim()) return void toast.error('Give a reason for rejecting.');
    respond.mutate({ id: request.id, approve, receiptUrl: receipt || undefined, reason: reason.trim() || undefined }, {
      onSuccess: () => { toast.success(approve ? 'Funds released' : 'Request rejected'); setRejecting(false); },
      onError: (error) => toast.error(getApiErrorMessage(error)),
    });
  };

  return (
    <article className={`${CARD} space-y-3 p-5 text-[13px]`}>
      <div className="flex flex-wrap justify-between gap-2">
        <h3 className="font-bold text-[#14213D]">Additional materials for order #{request.orderId}</h3>
        <span className="text-[#5B6475]">{request.purchasedAt ? 'Purchased' : request.status === 'PENDING' ? 'Awaiting accountant' : text(request.status)}</span>
      </div>
      <ul className="divide-y divide-[#EDF0F5]">
        {request.items.map((item, n) => (
          <li key={n} className="flex justify-between gap-3 py-2">
            <span className="font-semibold">{item.materialName}</span>
            <span className="text-[#5B6475]">{item.quantity} {item.unit} at {money(item.estimatedUnitCost)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between font-extrabold text-[#14213D]"><span>Total</span><span>{money(request.total)}</span></p>
      <div className="flex flex-wrap items-center gap-3">
        {request.receiptUrl && <a href={request.receiptUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#2F5BEA] hover:underline">View receipt</a>}
        {canPurchase && can('buyMaterials') && request.status === 'PAID' && !request.purchasedAt && (
          <Button size="sm" className="ml-auto" onClick={() => setConfirming(true)}>Mark as purchased</Button>
        )}
      </div>
      {request.rejectionReason && <p className="text-[#B42318]">Rejected: {request.rejectionReason}</p>}
      {confirming && (
        <Modal title="Mark extra materials as purchased?" description="This cannot be undone."
          onClose={() => !buy.isPending && setConfirming(false)}
          footer={<>
            <Button variant="secondary" disabled={buy.isPending} onClick={() => setConfirming(false)}>Cancel</Button>
            <Button isLoading={buy.isPending} loadingText="Saving" onClick={purchase}>Yes, mark as purchased</Button>
          </>}>
          <p className="text-[13px] text-[#5B6475]">Every material in this request will be recorded as bought.</p>
        </Modal>
      )}
      {canRespond && request.status === 'PENDING' && (
        <div className="space-y-3 border-t border-[#EDF0F5] pt-3">
          <ReceiptUpload label="Transfer receipt (required to pay)" value={receipt} onChange={setReceipt} onBusyChange={setUploading} />
          <Button size="sm" fullWidth disabled={!receipt || uploading || respond.isPending} onClick={() => answer(true)}>Confirm money sent</Button>
          <Button size="sm" variant="danger" fullWidth disabled={respond.isPending} onClick={() => setRejecting(true)}>Reject request</Button>
        </div>
      )}
      {rejecting && (
        <Modal title="Reject this request?" description={`Additional materials for order #${request.orderId}`}
          onClose={() => !respond.isPending && setRejecting(false)}
          footer={<>
            <Button variant="secondary" disabled={respond.isPending} onClick={() => setRejecting(false)}>Cancel</Button>
            <Button variant="danger" disabled={!reason.trim()} isLoading={respond.isPending} loadingText="Rejecting" onClick={() => answer(false)}>Reject request</Button>
          </>}>
          <Input label="Reason for rejecting" maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
        </Modal>
      )}
    </article>
  );
}