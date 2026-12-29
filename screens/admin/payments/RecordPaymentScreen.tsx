'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useCurrentStaff } from '@/features/auth/hooks/useCurrentStaff';
import { useApproveLowDeposit } from '@/features/productionOrder/hooks/useApproveLowDeposit';
import { useProductionOrder } from '@/features/productionOrder/hooks/useProductionOrder';
import { useUpdatePaymentStatus } from '@/features/productionOrder/hooks/useUpdatePaymentStatus';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import OrderBrief from '../orders/OrderBrief';
import ReceiptUpload from '../orders/ReceiptUpload';
import { CARD, money } from '../orders/format';
import { minimumFirstPayment } from '../orders/firstPayment';

export default function RecordPaymentScreen({ id }: { id: number }) {
  const router = useRouter();
  const { data: order, error } = useProductionOrder(id);
  const update = useUpdatePaymentStatus();
  const [amount, setAmount] = useState('');
  const [receipt, setReceipt] = useState('');
  const [uploading, setUploading] = useState(false);
  const approve = useApproveLowDeposit();
  const isMd = useCurrentStaff().data?.role === 'MD';

  if (!order) {
    return <p className="p-10 text-center text-[13px] text-[#5B6475]">{error ? getApiErrorMessage(error) : 'Loading…'}</p>;
  }
  const received = Number(amount || 0);
  const open = order.balance > 0 && order.orderStatus !== 'REJECTED';
  const first = order.amountPaid <= 0;
  const minimum = minimumFirstPayment(order.total);
  const anyAmount = isMd || order.lowDepositApproved;

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (received <= 0 || received > order.balance) return void toast.error(`Enter up to ${money(order.balance)}.`);
    if (first && !anyAmount && received < minimum) {
      return void toast.error(`The first payment must be at least ${money(minimum)} (70%), unless the MD approves less.`);
    }
    update.mutate(
      {
        id,
        body: { paymentStatus: received >= order.balance ? 'PAID' : 'PART_PAYMENT', amount: received, receiptUrl: receipt || undefined },
      },
      {
        onSuccess: () => { toast.success('Payment recorded'); router.push('/payments'); },
        onError: (err) => toast.error(getApiErrorMessage(err)),
      },
    );
  };

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <section className={`${CARD} p-5`}>
        <OrderBrief order={order} heading="Payment for" showPaymentSummary={false} />
      </section>
      {open ? (
        <form noValidate onSubmit={save} className={`${CARD} space-y-4 p-5`}>
          <Input label="Amount received (₦)" type="number" min="0.01" step="0.01" max={order.balance}
            value={amount} onChange={(e) => setAmount(e.target.value)} />
          {first && (
            <p className="rounded-lg bg-[#F8F9FF] p-3 text-[12px] text-[#5B6475]">
              {order.lowDepositApproved ? 'Any amount is allowed for this order.'
                : isMd ? `The usual first payment is at least ${money(minimum)} (70%). As MD you can record less.`
                  : `The first payment must be at least ${money(minimum)} (70%). A lower amount needs the MD’s approval.`}
            </p>
          )}
          <dl className="grid grid-cols-2 items-end gap-3 text-[13px]">
            <div>
              <dt className="text-[13px] font-semibold text-[#067647]">Amount left</dt>
              <dd className="mt-1 text-[30px] font-extrabold text-[#067647]">{money(order.balance)}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#8A94A6]">Amount paid so far</dt>
              <dd className="mt-1 text-[18px] font-bold text-[#14213D]">{money(order.amountPaid)}</dd>
            </div>
          </dl>
          <ReceiptUpload value={receipt} onChange={setReceipt} onBusyChange={setUploading} />
          <Button type="submit" fullWidth disabled={received <= 0 || uploading} isLoading={update.isPending} loadingText="Saving">
            Record payment
          </Button>
          {first && isMd && !order.lowDepositApproved && (
            <Button variant="secondary" fullWidth isLoading={approve.isPending} loadingText="Approving"
              onClick={() => approve.mutate(id, {
                onSuccess: () => toast.success('Lower first payment approved'),
                onError: (err) => toast.error(getApiErrorMessage(err)),
              })}>
              Approve a lower amount for others to record
            </Button>
          )}
        </form>
      ) : (
        <p className={`${CARD} p-5 text-[13px] text-[#5B6475]`}>
          {order.orderStatus === 'REJECTED' ? 'This order was rejected.' : 'This order is fully paid.'}
        </p>
      )}
    </main>
  );
}
