'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Modal from '@/shared/ui/Modal';
import { FUND_TYPES, useRespondFundRequest, type FundRequest } from '@/features/fundRequest';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { money } from '../orders/format';
import ReceiptUpload from '../orders/ReceiptUpload';

const FIELD = '!h-9 !text-[12px]';

export default function RespondModal({ request, onClose }: { request: FundRequest; onClose: () => void }) {
  const [amount, setAmount] = useState(String(request.amount));
  const [receiptUrl, setReceiptUrl] = useState('');
  const [reason, setReason] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const respond = useRespondFundRequest();

  const send = (approve: boolean) => {
    if (respond.isPending || uploading) return;
    if (approve && !(Number(amount) > 0)) return setError('Enter the amount sent.');
    if (approve && !receiptUrl) return setError('Upload the receipt of the money sent.');
    if (!approve && !reason.trim()) return setError('Give a reason for rejecting.');
    setError('');
    respond.mutate(
      approve ? { id: request.id, approve, amount: Number(amount), receiptUrl } : { id: request.id, approve, reason },
      {
        onSuccess: () => { toast.success(approve ? 'Payment saved' : 'Request rejected'); onClose(); },
        onError: (err) => setError(getApiErrorMessage(err)),
      },
    );
  };

  return (
    <Modal title={`${FUND_TYPES[request.type]} for ${request.requesterName}`} description={`Asked for ${money(request.amount)}`} onClose={onClose}
      footer={
        <>
          <Button size="sm" variant="danger" disabled={respond.isPending || uploading} onClick={() => send(false)}>Reject</Button>
          <Button size="sm" disabled={uploading} isLoading={respond.isPending} loadingText="Saving" onClick={() => send(true)}>Save payment</Button>
        </>
      }>
      <div className="space-y-3 text-[12px] text-[#5B6475]">
        <p>{request.description}</p>
        {request.reference && <p>Reference: {request.reference}</p>}
        {request.proofUrl && (
          <a href={request.proofUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#2F5BEA] hover:underline">Open their receipt</a>
        )}
        <Input className={FIELD} label="Amount sent (₦)" type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <ReceiptUpload label="Receipt of the money sent" value={receiptUrl} onChange={setReceiptUrl} onBusyChange={setUploading} />
        <Input className={FIELD} label="Reason (only if rejecting)" maxLength={450} value={reason} onChange={(e) => setReason(e.target.value)} />
        {error && <p role="alert" className="text-[#B42318]">{error}</p>}
      </div>
    </Modal>
  );
}
