'use client';
import { useCan } from '@/features/auth/hooks/useCan';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import ConfirmDelete from '../ConfirmDelete';
import RowActions from '../RowActions';
import AddProductModal from './AddProductModal';
import { useDeleteProduct } from '@/features/product/hooks/useChangeProduct';
import type { UseQueryResult } from '@tanstack/react-query';
import { PackageSearch } from 'lucide-react';
import Button from '@/shared/ui/Button';
import type { PageResponse } from '@/features/common/types';
import type { ProductResponseDTO } from '@/features/product/types';
import { getApiErrorMessage, type ApiError } from '@/shared/utils/apiError';
import CustomerLink from '@/shared/ui/CustomerLink';

interface Props {
  query: UseQueryResult<PageResponse<ProductResponseDTO>, ApiError>;
  onClear: () => void;
}

export default function ProductsTable({ query, onClear }: Props) {
  const can = useCan();
  const { data, isPending, isError, error, isPlaceholderData, refetch } = query;
  const rows = data?.content ?? [];
  const [editing, setEditing] = useState<ProductResponseDTO | null>(null);
  const [deleting, setDeleting] = useState<ProductResponseDTO | null>(null);
  const remove = useDeleteProduct();

  const confirmDelete = () =>
    deleting && remove.mutate(deleting.id, {
      onSuccess: () => { toast.success(`${deleting.productName} deleted`); setDeleting(null); },
      onError: (err) => { toast.error(getApiErrorMessage(err)); setDeleting(null); },
    });

  const message = (title: string, text: string, action: string, onClick: () => void) => (
    <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
      <PackageSearch size={24} className="text-[#2F5BEA]" />
      <p className="font-semibold text-[#14213D]">{title}</p>
      <p className="text-sm text-[#5B6475]">{text}</p>
      <Button variant="secondary" onClick={onClick}>{action}</Button>
    </div>
  );

  return (
    <section>
      {isError ? (
        message('Products could not load', getApiErrorMessage(error), 'Try again', () => refetch())
      ) : !isPending && !rows.length ? (
        message('No products found', 'Try different filters.', 'Clear filters', onClear)
      ) : (
        <div className="overflow-x-auto">
          <table className={`w-full min-w-[560px] text-left text-[13px] transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}>
            <thead className="border-b border-[#E6E9F0] bg-white text-[10px] uppercase tracking-wider text-[#8A94A6]">
              <tr>
                {['Product', 'Customer', 'Company', 'Category'].map((h) => (
                  <th key={h} className="px-5 py-3 font-bold">{h}</th>
                ))}
                <th className="px-5 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F5]">
              {isPending
                ? Array.from({ length: 6 }, (_, i) => (
                    <tr key={i}>
                      <td colSpan={5} className="px-5 py-3">
                        <div className="h-6 animate-pulse rounded-lg bg-[#EEF1F7]" />
                      </td>
                    </tr>
                  ))
                : rows.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F8F9FF]">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0F4FF] text-xs font-semibold uppercase text-[#2F5BEA]">
                            {p.productName.charAt(0)}
                          </span>
                          <Link href={`/products/${p.id}`} className="font-semibold text-[#14213D] hover:underline">{p.productName}</Link>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-[#5B6475]">{p.customerName ? <CustomerLink id={p.customerId}>{p.customerName}</CustomerLink> : '—'}</td>
                      <td className="px-5 py-3 text-[#414B5F]">{p.companyName}</td>
                      <td className="px-5 py-3">
                        {p.categoryName ? (
                          <span className="rounded bg-[#F0F4FF] px-2 py-0.5 text-[10px] font-bold text-[#2F5BEA]">{p.categoryName}</span>
                        ) : (
                          <span className="text-[#8B93A5]">None</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        {can('manageCatalog') && (<RowActions name={p.productName} onEdit={() => setEditing(p)} onDelete={() => setDeleting(p)} />)}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <AddProductModal product={editing} onClose={() => setEditing(null)} />}
      {deleting && <ConfirmDelete note="The product will be removed." name={deleting.productName} busy={remove.isPending} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />}
    </section>
  );
}
