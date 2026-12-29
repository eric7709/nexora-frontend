'use client';
import { useCan } from '@/features/auth/hooks/useCan';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import CreateWorkOrderModal from '../work-orders/CreateWorkOrderModal';
import RejectOrderModal from './RejectOrderModal';
import Button from '@/shared/ui/Button';
import type { ProductionOrderResponseDTO } from '@/features/productionOrder/types';
import { PROCESS, processTone } from './format';

export default function OrderHeader({ order }: { order: ProductionOrderResponseDTO }) {
  const can = useCan();
  const [modal, setModal] = useState<'issue' | 'reject' | null>(null);
  const unpaid = order.orderStatus === 'ORDER_RECEIVED';
  const open = unpaid || order.orderStatus === 'PAYMENT_ACCEPTED';

  return (
    <header className="space-y-3">
      <Link href="/orders" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F5BEA] hover:underline">
        <ArrowLeft size={14} /> All orders
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[28px] font-bold tracking-tight text-[#14213D]">Order #{order.id}</h1>
            <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${processTone(order.orderStatus)}`}>
              {PROCESS[order.orderStatus]}
            </span>
          </div>
          <p className="text-[13px] text-[#5B6475]">
            {order.customerName}
            {order.mdCustomer && <span className="ml-2 rounded bg-[#FFF4E5] px-2 py-0.5 text-[11px] font-bold text-[#B54708]">MD’s customer</span>}
          </p>
        </div>
        {open && (
          <div className="flex flex-col items-end gap-1.5">
            <div className="flex gap-2">
              {can('rejectOrder') && (<Button size="sm" variant="secondary" onClick={() => setModal('reject')}>Reject order</Button>)}
              {can('manageWorkOrder') && (<Button size="sm" disabled={unpaid} onClick={() => setModal('issue')}>Issue work order</Button>)}
            </div>
            {unpaid && can('manageWorkOrder') && <p className="text-[11px] text-[#8A94A6]">Record a payment to issue the work order.</p>}
          </div>
        )}
      </div>
      {order.rejectionReason && (
        <p role="status" className="rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-[13px] text-[#B42318]">
          <span className="font-semibold">Reason for rejection:</span> {order.rejectionReason}
        </p>
      )}
      {modal === 'issue' && <CreateWorkOrderModal initialOrderId={String(order.id)} onClose={() => setModal(null)} />}
      {modal === 'reject' && <RejectOrderModal id={order.id} onClose={() => setModal(null)} />}
    </header>
  );
}
