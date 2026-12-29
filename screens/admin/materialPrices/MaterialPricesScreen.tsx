'use client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from '@/shared/utils/axiosInstance';
import { CARD, money } from '../orders/format';
import CsvUpload from '../shared/CsvUpload';
import { materialImport } from '../shared/setupImporters';
import { useMaterialPrices } from './useMaterialPrices';

export default function MaterialPricesScreen() {
  const prices = useMaterialPrices();
  const client = useQueryClient();
  const remove = (id: number) => axios.delete(`/api/material-prices/${id}`)
    .then(() => client.invalidateQueries({ queryKey: ['material-prices'] }));

  return (
    <main className="p-3 lg:p-4">
      <section className={`${CARD} space-y-3 p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[18px] font-bold text-[#14213D]">Material prices</h1>
            <p className="text-[12px] text-[#5B6475]">Fills in unit and cost on a bill of materials. Upload a name again to change its price.</p>
          </div>
          <CsvUpload {...materialImport} />
        </div>
        <ul className="divide-y divide-[#EDF0F5] text-[13px]">
          {prices.data?.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-2">
              <span className="flex-1 font-semibold">{p.name}</span>
              <span>{money(p.unitCost)} per {p.unit}</span>
              <button type="button" className="text-xs font-semibold text-[#DC2626] hover:underline" onClick={() => remove(p.id)}>Delete</button>
            </li>
          ))}
        </ul>
        {prices.data?.length === 0 && <p className="text-[12px] text-[#8A94A6]">No materials yet.</p>}
      </section>
    </main>
  );
}
