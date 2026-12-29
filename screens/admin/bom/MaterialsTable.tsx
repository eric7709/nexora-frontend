import type { BillOfMaterialsItemResponse } from '@/features/billOfMaterials/types';
import type { MaterialRequest } from '@/features/money';
import { money, text } from '../orders/format';

/** The main list and every additional request, in one table. */
export default function MaterialsTable({ items, requests }: { items: BillOfMaterialsItemResponse[]; requests: MaterialRequest[] }) {
  const rows = [
    ...items.map((i) => ({ ...i, key: `main-${i.id}`, source: 'Main list' })),
    // The API returns the newest request first; number them oldest first.
    ...[...requests].sort((a, b) => a.id - b.id).flatMap((r, n) => r.items.map((i, line) => ({
      ...i, key: `${r.id}-${line}`,
      source: `Extra ${n + 1}: ${r.purchasedAt ? 'Purchased' : r.status === 'PENDING' ? 'Awaiting accountant' : text(r.status)}`,
    }))),
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-[13px]">
        <thead className="border-b border-[#EDF0F5] text-[10px] uppercase tracking-wider text-[#8A94A6]">
          <tr>
            {['Material', 'Quantity', 'Unit cost', 'Amount', 'Request'].map((h) => <th key={h} className="py-2 pr-3 font-bold">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EDF0F5]">
          {rows.map((r) => (
            <tr key={r.key}>
              <td className="py-2 pr-3 font-semibold">{r.materialName}</td>
              <td className="py-2 pr-3">{r.quantity} {r.unit}</td>
              <td className="py-2 pr-3">{money(r.estimatedUnitCost ?? 0)}</td>
              <td className="py-2 pr-3 font-semibold">{money(r.quantity * (r.estimatedUnitCost ?? 0))}</td>
              <td className="py-2 text-[#5B6475]">{r.source}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
