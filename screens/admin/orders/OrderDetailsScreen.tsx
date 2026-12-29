'use client';
import { useProductionOrder } from '@/features/productionOrder/hooks/useProductionOrder';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, money, text } from './format';
import OrderHeader from './OrderHeader';
import OrderProgress from './OrderProgress';
import OrderProducts from './OrderProducts';
import PaymentPanel from './PaymentPanel';

export default function OrderDetailsScreen({ id }: { id: number }) {
  const { data: order, error, isPending, refetch } = useProductionOrder(id);

  return (
    <main className="space-y-3 p-3 lg:p-4">
      {order ? (
        <>
          <OrderHeader order={order} />
          <OrderProgress order={order} />
          <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-3">
              <OrderProducts items={order.items} />
              <section className={`${CARD} grid gap-4 p-5 text-[13px] sm:grid-cols-[2fr_1fr_1fr_1fr]`}>
                {[
                  ['Delivery address', order.deliveryAddress || 'Not provided'],
                  ['Delivery status', text(order.deliveryStatus)],
                  ['Delivery fee', money(order.deliveryFee ?? 0)],
                  ['Sales person', order.salesPersonName || 'Not recorded'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[12px] text-[#8A94A6]">{label}</p>
                    <p className="mt-1 font-semibold text-[#14213D]">{value}</p>
                  </div>
                ))}
              </section>
            </div>
            <PaymentPanel key={order.id} order={order} />
          </div>
        </>
      ) : (
        <div className={`${CARD} p-10 text-center text-[13px] text-[#5B6475]`}>
          {isPending ? (
            'Loading order…'
          ) : (
            <>
              <p role="alert" className="text-[#B42318]">{getApiErrorMessage(error)}</p>
              <button type="button" onClick={() => refetch()} className="mt-3 font-semibold text-[#2F5BEA]">Try again</button>
            </>
          )}
        </div>
      )}
    </main>
  );
}
