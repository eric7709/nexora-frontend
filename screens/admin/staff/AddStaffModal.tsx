'use client';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import axios from '@/shared/utils/axiosInstance';
import BirthdayFields from '@/shared/ui/BirthdayFields';
import { halfBirthday } from '@/shared/utils/birthday';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Modal from '@/shared/ui/Modal';
import Select from '@/shared/ui/Select';
import type { StaffRole } from '@/features/enums/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { ROLES, roleLabel } from './roles';

export default function AddStaffModal({ onClose }: { onClose: () => void }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<StaffRole>('SALES');
  const [birthday, setBirthday] = useState({ month: '', day: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const client = useQueryClient();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!fullName.trim() || !email.trim()) return setError('Enter a full name and an email.');
    if (halfBirthday(birthday.month, birthday.day)) return setError('Choose both the birthday month and day.');
    setBusy(true);
    setError('');
    try {
      await axios.post('/api/auth/staff', { fullName: fullName.trim(), email: email.trim(), role,
        birthMonth: Number(birthday.month) || undefined, birthDay: Number(birthday.day) || undefined });
      toast.success(`Account created for ${fullName.trim()}`);
      await client.invalidateQueries({ queryKey: ['staff'] });
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal title="Add staff" description="The password is emailed, or is the default password while testing." onClose={onClose}
      footer={
        <>
          <Button size="sm" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button size="sm" type="submit" form="new-staff" isLoading={busy} loadingText="Saving">Add staff</Button>
        </>
      }>
      <form id="new-staff" onSubmit={submit} className="space-y-3">
        <Input className="!h-9 !text-[12px]" label="Full name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <Input className="!h-9 !text-[12px]" label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Select className="!h-9 !text-[12px]" label="Role" value={role} onChange={(e) => setRole(e.target.value as StaffRole)}
          options={ROLES.map((r) => ({ value: r, label: roleLabel(r) }))} />
        <BirthdayFields className="!h-9 !text-[12px]" month={birthday.month} day={birthday.day}
          onChange={(month, day) => setBirthday({ month, day })} />
        {error && <p role="alert" className="text-[12px] text-[#B42318]">{error}</p>}
      </form>
    </Modal>
  );
}
