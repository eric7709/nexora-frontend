import type { WorkOrderBatch } from '@/features/workOrder/types';
import { CARD } from '../orders/format';

export default function WorkOrderBatches({ batches }: { batches: WorkOrderBatch[] }) {
  return (
    <section className={`${CARD} overflow-x-auto`}>
      <h2 className="px-5 py-4 text-[14px] font-bold text-[#14213D]">Batches</h2>
      {batches.length ? (
        <table className="w-full min-w-[520px] text-left text-[13px]">
          <thead className="border-y border-[#E6E9F0] bg-[#F8F9FA] text-[10px] uppercase tracking-wider text-[#8A94A6]">
            <tr>
              {['Batch number', 'Product', 'Quantity'].map((h) => (
                <th key={h} className="px-5 py-3 font-bold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF0F5]">
            {batches.map((b) => (
              <tr key={b.id}>
                <td className="px-5 py-3 font-semibold text-[#14213D]">{b.batchNumber}</td>
                <td className="px-5 py-3">{b.productName}</td>
                <td className="px-5 py-3">{b.quantity.toLocaleString('en-NG')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="border-t border-[#E6E9F0] p-8 text-center text-[13px] text-[#8A94A6]">No batches yet.</p>
      )}
    </section>
  );
}
