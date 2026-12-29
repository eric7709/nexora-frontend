'use client';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useRecordDeliveryPayment } from '@/features/money';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import FilterDropdown from '../products/FilterDropdown';
import ReceiptUpload from '../orders/ReceiptUpload';
import { useAllOrders } from '../orders/useAllOrders';

export default function DeliveryPaymentForm({ onSaved }: { onSaved: () => void }) {
  const orders = useAllOrders({ sortBy: 'id', sortDirection: 'desc' });
  const record = useRecordDeliveryPayment();
  const [orderId, setOrderId] = useState('');
  const [outgoing, setOutgoing] = useState(false);
  const [courierName, setCourierName] = useState('');
  const [amount, setAmount] = useState('');
  const [receipt, setReceipt] = useState('');
  const [uploading, setUploading] = useState(false);

  const options = [
    { value: '', label: orders.isError ? 'Could not load orders' : 'Select an order' },
    ...(orders.data ?? []).filter((o) => o.orderStatus !== 'REJECTED').map((o) => ({
      value: String(o.id), label: `#${o.id} ${o.customerName}, ${o.items.map((i) => i.productName).join(', ')}`,
    })),
  ];

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!orderId) return void toast.error('Select an order.');
    if (outgoing && !courierName.trim()) return void toast.error('Enter the courier paid.');
    if (!(Number(amount) > 0)) return void toast.error('Enter the amount.');
    record.mutate(
      { orderId: Number(orderId), outgoing, amount: Number(amount), courierName: outgoing ? courierName.trim() : undefined, receiptUrl: receipt || undefined },
      {
        onSuccess: () => { toast.success('Delivery payment recorded'); onSaved(); },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      },
    );
  };

  return (
    <form noValidate onSubmit={save} className="space-y-4 p-5">
      <div>
        <span className="mb-1.5 block text-[13px] font-semibold text-[#14213D]">Order</span>
        <FilterDropdown label="Order" value={orderId} options={options} onChange={setOrderId} />
      </div>
      <fieldset className="flex flex-wrap gap-4 text-[13px]">
        <legend className="mb-2 text-[13px] font-semibold text-[#14213D]">Direction</legend>
        <label className="flex items-center gap-2">
          <input type="radio" name="direction" checked={!outgoing} onChange={() => setOutgoing(false)} /> Received from customer
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name="direction" checked={outgoing} onChange={() => setOutgoing(true)} /> Paid to courier
        </label>
      </fieldset>
      {outgoing && <Input label="Courier" maxLength={180} value={courierName} onChange={(e) => setCourierName(e.target.value)} />}
      <Input label="Amount (₦)" type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <ReceiptUpload value={receipt} onChange={setReceipt} onBusyChange={setUploading} />
      <Button type="submit" size="sm" disabled={uploading} isLoading={record.isPending} loadingText="Saving">Record delivery payment</Button>
    </form>
  );
}
