'use client';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Modal from '@/shared/ui/Modal';
import Select from '@/shared/ui/Select';
import Textarea from '@/shared/ui/Textarea';
import { FUND_TYPES, useCreateFundRequest, type FundType } from '@/features/fundRequest';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import ReceiptUpload from '../orders/ReceiptUpload';

const FIELD = '!h-9 !text-[12px]';

export default function NewFundRequestModal({ onClose }: { onClose: () => void }) {
  const [type, setType] = useState<FundType>('AIRTIME');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [reference, setReference] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const create = useCreateFundRequest();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (create.isPending || uploading) return;
    if (!(Number(amount) > 0) || !description.trim()) return setError('Enter the amount and what it is for.');
    setError('');
    create.mutate(
      { type, amount: Number(amount), description, reference: reference.trim() || undefined, proofUrl: proofUrl || undefined },
      {
        onSuccess: () => { toast.success('Request sent to the accountant'); onClose(); },
        onError: (err) => setError(getApiErrorMessage(err)),
      },
    );
  };

  return (
    <Modal title="Request funds" description="The accountant is notified when you send it." onClose={onClose}
      footer={
        <>
          <Button size="sm" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button size="sm" type="submit" form="new-fund-request" disabled={uploading} isLoading={create.isPending} loadingText="Sending">Send request</Button>
        </>
      }>
      <form id="new-fund-request" onSubmit={submit} noValidate className="space-y-3">
        <Select className={FIELD} label="What is it?" value={type} onChange={(e) => setType(e.target.value as FundType)}
          options={Object.entries(FUND_TYPES).map(([value, label]) => ({ value, label }))} />
        <Input className={FIELD} label="Amount (₦)" type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <Textarea className="!min-h-20 !text-[12px]" label="What is it for?" maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} />
        <Input className={FIELD} label="Reference (optional)" maxLength={180} value={reference} onChange={(e) => setReference(e.target.value)} />
        <ReceiptUpload label="Your receipt, if you already spent the money (optional)" value={proofUrl} onChange={setProofUrl} onBusyChange={setUploading} />
        {error && <p role="alert" className="text-[12px] text-[#B42318]">{error}</p>}
      </form>
    </Modal>
  );
}
