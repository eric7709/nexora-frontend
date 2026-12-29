'use client';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import axios from '@/shared/utils/axiosInstance';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Modal from '@/shared/ui/Modal';
import { getApiErrorMessage } from '@/shared/utils/apiError';

export default function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', repeat: '' });
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.newPassword.length < 8) return setProblem('Use at least 8 characters.');
    if (form.newPassword !== form.repeat) return setProblem('The new passwords do not match.');
    setBusy(true);
    setProblem('');
    try {
      await axios.post('/api/auth/change-password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password changed');
      onClose();
    } catch (error) {
      setProblem(getApiErrorMessage(error as Parameters<typeof getApiErrorMessage>[0]));
      setBusy(false);
    }
  };
  const field = (key: keyof typeof form, label: string) => (
    <Input label={label} type="password" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
  );

  return (
    <Modal title="Change password" onClose={onClose}
      footer={<>
        <Button size="sm" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button size="sm" type="submit" form="change-password" isLoading={busy} loadingText="Saving">Save password</Button>
      </>}>
      <form id="change-password" onSubmit={submit} noValidate className="space-y-3">
        {field('currentPassword', 'Current password')}
        {field('newPassword', 'New password')}
        {field('repeat', 'Repeat new password')}
        {problem && <p role="alert" className="text-[13px] text-[#B42318]">{problem}</p>}
      </form>
    </Modal>
  );
}
