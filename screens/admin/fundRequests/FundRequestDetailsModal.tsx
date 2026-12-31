'use client';
import { useEffect, useRef } from 'react';
import Button from '@/shared/ui/Button';
import { FUND_STATUSES, FUND_TYPES, type FundRequest } from '@/features/fundRequest';
import { money } from '../orders/format';

export default function FundRequestDetailsModal({ request: r, onClose }: { request: FundRequest; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const details = [
    ['Date', new Date(r.createdAt).toLocaleDateString('en-NG')],
    ['Staff', r.requesterName],
    ['Type', FUND_TYPES[r.type]],
    ['Status', FUND_STATUSES[r.status]],
    ['Amount requested', money(r.amount)],
    ['Amount sent', r.paidAmount !== null ? money(r.paidAmount) : null],
    ['Reference', r.reference],
    ['Description', r.description],
    ['Reason for rejection', r.rejectionReason],
  ];

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="fund-details-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-5 shadow-lg backdrop:bg-black/40">
      <h2 id="fund-details-title" className="text-[16px] font-bold text-[#14213D]">Request details</h2>
      <dl className="mt-4 space-y-3 text-[13px]">
        {details.filter(([, value]) => value).map(([label, value]) => (
          <div key={label}>
            <dt className="text-[12px] text-[#8A94A6]">{label}</dt>
            <dd className="whitespace-pre-wrap break-words font-semibold text-[#14213D]">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex gap-4 text-[13px] font-semibold text-[#2F5BEA]">
        {r.proofUrl && <a href={r.proofUrl} target="_blank" rel="noreferrer">Staff receipt</a>}
        {r.receiptUrl && <a href={r.receiptUrl} target="_blank" rel="noreferrer">Payment receipt</a>}
      </div>
      <div className="mt-5 flex justify-end">
        <Button size="sm" variant="secondary" onClick={onClose}>Close</Button>
      </div>
    </dialog>
  );
}