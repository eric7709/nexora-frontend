'use client';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Modal from '@/shared/ui/Modal';
import { useSearchProductionOrders } from '@/features/productionOrder/hooks/useSearchProductionOrders';
import { useCreateWorkOrder } from '@/features/workOrder/hooks/useCreateWorkOrder';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import FilterDropdown from '../products/FilterDropdown';

export default function CreateWorkOrderModal({ initialOrderId, onClose }: { initialOrderId: string; onClose: () => void }) {
  const [orderId, setOrderId] = useState(initialOrderId);
  const [startDate, setStart] = useState('');
  const [endDate, setEnd] = useState('');
  const [error, setError] = useState('');
  const orders = useSearchProductionOrders({ limit: 100, sortBy: 'id', sortDirection: 'desc' });
  const create = useCreateWorkOrder();
  const options = (orders.data?.content ?? []).filter((o) => o.orderStatus === 'PAYMENT_ACCEPTED').map((o) => ({ value: String(o.id), label: `Order #${o.id} · ${[...new Set(o.items.map((i) => i.productName))].join(', ')}` }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (create.isPending) return;
    if (!orderId || !startDate || !endDate) return setError('Choose an order and both dates.');
    if (endDate < startDate) return setError('The end date cannot be before the start date.');
    setError('');
    create.mutate({ productionOrderId: Number(orderId), startDate, endDate }, {
      onSuccess: () => { toast.success('Work order issued'); onClose(); },
      onError: (err) => setError(getApiErrorMessage(err)),
    });
  };

  return (
    <Modal title="Issue work order" description="Set the production dates for an order." onClose={onClose}
      footer={
        <>
          <Button size="sm" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button size="sm" type="submit" form="new-work-order" isLoading={create.isPending} loadingText="Issuing">
            Issue work order
          </Button>
        </>
      }>
      <form id="new-work-order" onSubmit={submit} noValidate className="min-h-72 space-y-3">
        <FilterDropdown label="Order" value={orderId} options={[{ value: '', label: 'Choose one' }, ...options]} onChange={setOrderId} />
        <Input label="Start date" type="date" className="!h-10 !text-[13px]" value={startDate} onChange={(e) => setStart(e.target.value)} />
        <Input label="End date" type="date" className="!h-10 !text-[13px]" min={startDate} value={endDate} onChange={(e) => setEnd(e.target.value)} />
        {error && <p role="alert" className="text-[12px] text-[#B42318]">{error}</p>}
      </form>
    </Modal>
  );
}
