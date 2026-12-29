'use client';
import { CARD } from '../orders/format';
import CsvUpload from '../shared/CsvUpload';
import { pastOrderImport } from '../shared/setupImporters';

export default function SetupScreen() {
  return (
    <main className="space-y-3 p-3 lg:p-4">
      <section className={`${CARD} flex flex-wrap items-center justify-between gap-3 p-5`}>
        <div>
          <h1 className="text-[18px] font-bold text-[#14213D]">Past orders</h1>
          <p className="text-[12px] text-[#5B6475]">One-time move from your old system. Upload customers and products first.</p>
        </div>
        <CsvUpload {...pastOrderImport} />
      </section>
    </main>
  );
}
