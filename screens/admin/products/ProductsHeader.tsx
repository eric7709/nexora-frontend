'use client';
import { useCan } from '@/features/auth/hooks/useCan';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import AddProductModal from './AddProductModal';
import Button from '@/shared/ui/Button';
import CsvUpload from '../shared/CsvUpload';
import { productImport } from '../shared/setupImporters';

export default function ProductsHeader({ total }: { total?: number }) {
  const can = useCan();
  const [adding, setAdding] = useState(false);

  return (
    <header className="rounded-xl border border-[#EDF0F5] bg-white shadow-[0_1px_2px_rgb(20_34_62/.025),0_8px_26px_rgb(20_34_62/.045)] flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Products</h1>
        <p className="mt-1 text-[13px] text-[#5B6475]">
          Manage products by company and category{total !== undefined && ` (${total} total)`}.
        </p>
      </div>
      {can('manageCatalog') && (
        <div className="flex flex-wrap gap-2">
          <CsvUpload {...productImport} />
          <Button size="sm" className="!rounded-lg" leftIcon={<Plus size={14} />} onClick={() => setAdding(true)}>Add product</Button>
        </div>
      )}
      {adding && <AddProductModal onClose={() => setAdding(false)} />}
    </header>
  );
}
