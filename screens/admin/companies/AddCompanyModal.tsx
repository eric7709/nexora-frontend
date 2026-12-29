'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Modal from '@/shared/ui/Modal';
import CustomerSearchSelect from '@/shared/ui/CustomerSearchSelect';
import { useUpdateCompany } from '@/features/company/hooks/useChangeCompany';
import { useCreateCompany } from '@/features/company/hooks/useCreateCompany';
import type { CompanyResponseDTO } from '@/features/company/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';

const FIELD = '!h-10 !text-[13px]';

interface Props {
  company?: CompanyResponseDTO;
  onClose: () => void;
}

export default function AddCompanyModal({ company, onClose }: Props) {
  const [form, setForm] = useState({
    name: company?.name ?? '',
    phone: company?.phone ?? '',
    email: company?.email ?? '',
    address: company?.address ?? '',
    customerId: String(company?.customerId ?? ''),
  });
  const [nameError, setNameError] = useState('');
  const create = useCreateCompany();
  const update = useUpdateCompany();
  const busy = create.isPending || update.isPending;

  const set = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;

    const name = form.name.trim();
    if (!name) return setNameError('Enter a company name.');

    const body = {
      name,
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      customerId: form.customerId ? Number(form.customerId) : undefined,
    };
    const options = {
      onSuccess: () => {
        toast.success(`${name} saved`);
        onClose();
      },
      onError: (error: unknown) => {
        toast.error(getApiErrorMessage(error));
      },
    };

    if (company) update.mutate({ id: company.id, body }, options);
    else create.mutate(body, options);
  };

  return (
    <Modal
      title={company ? 'Edit company' : 'Add company'}
      description="Products belong to a company."
      onClose={onClose}
      footer={
        <>
          <Button size="sm" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" type="submit" form="add-company" isLoading={busy} loadingText="Saving…">
            {company ? 'Save changes' : 'Add company'}
          </Button>
        </>
      }
    >
      <form id="add-company" onSubmit={submit} noValidate className="space-y-3">
        <Input
          label="Name"
          autoFocus
          maxLength={180}
          value={form.name}
          error={nameError || undefined}
          className={FIELD}
          onChange={(e) => {
            set('name', e.target.value);
            setNameError('');
          }}
        />
        <Input
          label="Phone (optional)"
          type="tel"
          maxLength={40}
          value={form.phone}
          className={FIELD}
          onChange={(e) => set('phone', e.target.value)}
        />
        <Input
          label="Email (optional)"
          type="email"
          maxLength={180}
          value={form.email}
          className={FIELD}
          onChange={(e) => set('email', e.target.value)}
        />
        <Input
          label="Address (optional)"
          maxLength={255}
          value={form.address}
          className={FIELD}
          onChange={(e) => set('address', e.target.value)}
        />
        <CustomerSearchSelect
          value={form.customerId}
          selectedName={company?.customerName}
          clearLabel="No customer"
          onChange={(value) => set('customerId', value)}
        />
      </form>
    </Modal>
  );
}