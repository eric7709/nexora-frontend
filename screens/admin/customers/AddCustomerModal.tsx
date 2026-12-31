'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import BirthdayFields from '@/shared/ui/BirthdayFields';
import { halfBirthday } from '@/shared/utils/birthday';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Modal from '@/shared/ui/Modal';
import Select from '@/shared/ui/Select';
import { useUpdateCustomer } from '@/features/customer/hooks/useChangeCustomer';
import { useCreateCustomer } from '@/features/customer/hooks/useCreateCustomer';
import type { CustomerResponseDTO } from '@/features/customer/types';
import type { CustomerTitle } from '@/features/enums/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';

const FIELD = '!h-10 !text-[13px]';

const TITLES = [
  { value: '', label: 'No title' },
  { value: 'MR', label: 'Mr' },
  { value: 'MRS', label: 'Mrs' },
  { value: 'MS', label: 'Ms' },
  { value: 'MISS', label: 'Miss' },
  { value: 'DR', label: 'Dr' },
  { value: 'PROF', label: 'Prof' },
  { value: 'OTHER', label: 'Other' },
];

interface Props {
  customer?: CustomerResponseDTO;
  onClose: () => void;
}

export default function AddCustomerModal({ customer, onClose }: Props) {
  const [form, setForm] = useState({
    title: customer?.title ?? '',
    fullName: customer?.fullName ?? '',
    phone: customer?.phone ?? '',
    email: customer?.email ?? '',
    birthMonth: String(customer?.birthMonth ?? ''),
    birthDay: String(customer?.birthDay ?? ''),
  });
  const [nameError, setNameError] = useState('');
  const create = useCreateCustomer();
  const update = useUpdateCustomer();
  const busy = create.isPending || update.isPending;

  const set = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;

    const fullName = form.fullName.trim();
    if (!fullName) return setNameError('Enter the customer’s full name.');

    if (halfBirthday(form.birthMonth, form.birthDay)) return void toast.error('Choose both the birthday month and day.');

    const body = {
      title: (form.title || undefined) as CustomerTitle | undefined,
      fullName,
      phone: form.phone.trim(),
      email: form.email.trim(),
      birthMonth: Number(form.birthMonth) || undefined,
      birthDay: Number(form.birthDay) || undefined,
    };
    const options = {
      onSuccess: () => {
        toast.success(`${fullName} saved`);
        onClose();
      },
      onError: (error: unknown) => {
        toast.error(getApiErrorMessage(error));
      },
    };

    if (customer) update.mutate({ id: customer.id, body }, options);
    else create.mutate(body, options);
  };

  return (
    <Modal
      title={customer ? 'Edit customer' : 'Add customer'}
      description="Companies belong to a customer."
      onClose={onClose}
      footer={
        <>
          <Button size="sm" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" type="submit" form="add-customer" isLoading={busy} loadingText="Saving…">
            {customer ? 'Save changes' : 'Add customer'}
          </Button>
        </>
      }
    >
      <form id="add-customer" onSubmit={submit} noValidate className="space-y-3">
        <Select
          label="Title (optional)"
          value={form.title}
          className={FIELD}
          options={TITLES}
          onChange={(e) => set('title', e.target.value)}
        />
        <Input
          label="Full name"
          autoFocus
          maxLength={180}
          value={form.fullName}
          error={nameError || undefined}
          className={FIELD}
          onChange={(e) => {
            set('fullName', e.target.value);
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
        <BirthdayFields className={FIELD} month={form.birthMonth} day={form.birthDay}
          onChange={(birthMonth, birthDay) => setForm((current) => ({ ...current, birthMonth, birthDay }))} />
      </form>
    </Modal>
  );
}
