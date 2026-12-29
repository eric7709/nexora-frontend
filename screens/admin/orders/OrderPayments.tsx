'use client';
import { useOrderPayments } from '@/features/money';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { money } from './format';

/** Each payment made on this order, next to its receipt. */
export default function OrderPayments({ orderId }: { orderId: number }) {
  const { data, error } = useOrderPayments(orderId);

  if (error) return <p role="alert" className="text-[12px] text-[#B42318]">{getApiErrorMessage(error)}</p>;
  if (!data?.length) return null;

  return (
    <ul aria-label="Payments made" className="divide-y divide-[#EDF0F5] border-y border-[#EDF0F5]">
      {data.map((p) => (
        <li key={p.id} className="flex items-center justify-between gap-3 py-3">
          <div>
            <p className="text-[13px] font-semibold text-[#14213D]">{money(p.amount)}</p>
            <p className="text-[11px] text-[#667085]">
              {p.type === 'DELIVERY' ? 'Delivery, ' : ''}
              {p.recordedAt ? new Date(p.recordedAt).toLocaleDateString('en-NG') : 'Earlier payment'}
            </p>
            {p.recordedBy && <p className="text-[11px] text-[#8A94A6]">Recorded by {p.recordedBy}</p>}
          </div>
          {p.receiptUrl ? (
            <a href={p.receiptUrl} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1 text-[11px] font-semibold text-[#2F5BEA] hover:underline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.receiptUrl} alt={`Receipt for ${money(p.amount)}`} className="h-12 w-12 rounded-lg border border-[#E6E9F0] object-cover" />
              Open receipt
            </a>
          ) : (
            <span className="text-[11px] text-[#8A94A6]">No receipt</span>
          )}
        </li>
      ))}
    </ul>
  );
}
