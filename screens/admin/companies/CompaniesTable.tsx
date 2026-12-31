'use client';
import { useCan } from '@/features/auth/hooks/useCan';
import { useState } from 'react';
import { toast } from 'sonner';
import ConfirmDelete from '../ConfirmDelete';
import RowActions from '../RowActions';
import AddCompanyModal from './AddCompanyModal';
import { useDeleteCompany } from '@/features/company/hooks/useChangeCompany';
import type { UseQueryResult } from '@tanstack/react-query';
import { Building2 } from 'lucide-react';
import Button from '@/shared/ui/Button';
import type { PageResponse } from '@/features/common/types';
import type { CompanyResponseDTO } from '@/features/company/types';
import { getApiErrorMessage, type ApiError } from '@/shared/utils/apiError';
import CustomerLink from '@/shared/ui/CustomerLink';

interface Props {
  query: UseQueryResult<PageResponse<CompanyResponseDTO>, ApiError>;
  onClear: () => void;
}

export default function CompaniesTable({ query, onClear }: Props) {
  const can = useCan();
  const { data, isPending, isError, error, refetch } = query;
  const rows = data?.content ?? [];
  const [editing, setEditing] = useState<CompanyResponseDTO | null>(null);
  const [deleting, setDeleting] = useState<CompanyResponseDTO | null>(null);
  const remove = useDeleteCompany();

  const confirmDelete = () =>
    deleting && remove.mutate(deleting.id, {
      onSuccess: () => { toast.success(`${deleting.name} deleted`); setDeleting(null); },
      onError: (err) => { toast.error(getApiErrorMessage(err)); setDeleting(null); },
    });

  const message = (title: string, text: string, action: string, onClick: () => void) => (
    <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
      <Building2 size={24} className="text-[#2F5BEA]" />
      <p className="font-semibold text-[#14213D]">{title}</p>
      <p className="text-[13px] text-[#5B6475]">{text}</p>
      <Button size="sm" variant="secondary" onClick={onClick}>{action}</Button>
    </div>
  );

  if (isError) return message('Companies could not load', getApiErrorMessage(error), 'Try again', () => refetch());
  if (!isPending && !rows.length) return message('No companies found', 'Add one, or change your filters.', 'Clear filters', onClear);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-[13px]">
        <thead className="border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]">
          <tr>
            <th className="px-5 py-3 font-bold">Company</th>
            <th className="px-5 py-3 font-bold">Phone</th><th className="px-5 py-3 font-bold">Email</th><th className="px-5 py-3 font-bold">Address</th><th className="px-5 py-3 font-bold">Customer</th>
            <th className="px-5 py-3 text-right font-bold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EDF0F5]">
          {isPending
            ? Array.from({ length: 6 }, (_, i) => (
                <tr key={i}>
                  <td colSpan={6} className="px-5 py-3">
                    <div className="h-6 animate-pulse rounded-lg bg-[#EEF1F7]" />
                  </td>
                </tr>
              ))
            : rows.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8F9FF]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0F4FF] text-[#2F5BEA]">
                        <Building2 size={14} />
                      </span>
                      <span className="font-semibold text-[#14213D]">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-[12px] text-[#5B6475]">{c.phone || <span className="text-[#8B93A5]">None</span>}</td>
                  <td className="px-5 py-3 text-[12px] text-[#5B6475]">{c.email || <span className="text-[#8B93A5]">None</span>}</td>
                  <td className="px-5 py-3 text-[12px] text-[#5B6475]">{c.address || <span className="text-[#8B93A5]">None</span>}</td>
                  <td className="px-5 py-3 text-[12px] text-[#5B6475]">{c.customerName ? <CustomerLink id={c.customerId}>{c.customerName}</CustomerLink> : <span className="text-[#8B93A5]">None</span>}</td>
                  <td className="px-5 py-3">
                    {can('manageCatalog') && (<RowActions name={c.name} onEdit={() => setEditing(c)} onDelete={() => setDeleting(c)} />)}
                  </td>
                </tr>
              ))}
        </tbody>
      </table>
      {editing && <AddCompanyModal company={editing} onClose={() => setEditing(null)} />}
      {deleting && <ConfirmDelete note="A company with products cannot be deleted." name={deleting.name} busy={remove.isPending} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />}
    </div>
  );
}
