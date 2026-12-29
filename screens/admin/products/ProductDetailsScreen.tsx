'use client';
import { useProduct } from '@/features/product/hooks/useProduct';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, money } from '../orders/format';

export default function ProductDetailsScreen({ id }: { id: number }) {
  const { data: product, error } = useProduct(id);

  if (!product) {
    return <p className="p-10 text-center text-[13px] text-[#5B6475]">{error ? getApiErrorMessage(error) : 'Loading…'}</p>;
  }

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} p-5`}>
        <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">{product.productName}</h1>
        <p className="mt-1 text-[13px] text-[#5B6475]">
          {product.companyName} · {product.categoryName || 'No category'}
        </p>
      </header>
      <dl className={`${CARD} grid grid-cols-2 gap-4 p-5 text-[13px] lg:grid-cols-4`}>
        {[
          ['NAFDAC number', product.nafdacNumber || 'Not provided'],
          ['Form', product.form?.toLowerCase() || 'Not set'],
          ['Size', `${product.unit}${product.measurement.toLowerCase()}`],
          ['Price', money(product.price)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]">{label}</dt>
            <dd className="mt-1 font-semibold text-[#14213D]">{value}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
