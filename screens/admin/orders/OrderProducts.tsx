import type { ProductionOrderItemResponse } from '@/features/productionOrder/types';
import { CARD, money } from './format';

export default function OrderProducts({ items }: { items: ProductionOrderItemResponse[] }) {
  return (
    <section className={`${CARD} overflow-x-auto`}>
      <h2 className="px-5 py-4 text-[14px] font-bold text-[#14213D]">Products</h2>
      <table className="w-full min-w-[620px] text-left text-[13px]">
        <thead className="border-y border-[#E6E9F0] bg-[#F8F9FA] text-[10px] uppercase tracking-wider text-[#8A94A6]">
          <tr>
            {['Product', 'Quantity', 'Unit price', 'Amount'].map((h) => (
              <th key={h} className="px-5 py-3 font-bold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EDF0F5]">
          {items.map((item) => (
            <tr key={item.id}>
              <td className="px-5 py-3">
                <p className="font-semibold text-[#14213D]">{item.productName}</p>
              </td>
              <td className="px-5 py-3">{item.quantity.toLocaleString('en-NG')}</td>
              <td className="px-5 py-3">{money(item.pricePerUnit)}</td>
              <td className="px-5 py-3 font-semibold">{money(item.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
