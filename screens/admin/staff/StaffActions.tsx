'use client';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import axios from '@/shared/utils/axiosInstance';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Modal from '@/shared/ui/Modal';
import Select from '@/shared/ui/Select';
import type { StaffRole } from '@/features/enums/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { ROLES, roleLabel } from './roles';

export type Member = { id: number; fullName: string; email: string; role: StaffRole; active: boolean };

export default function StaffActions({ member }: { member: Member }) {
  const [open, setOpen] = useState<'edit' | 'status' | 'delete'>();
  const [form, setForm] = useState(member);
  const [busy, setBusy] = useState(false);
  const client = useQueryClient();
  const close = () => !busy && setOpen(undefined);

  const run = async (request: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await request();
      toast.success(done);
      await client.invalidateQueries({ queryKey: ['staff'] });
      setOpen(undefined);
    } catch (error) {
      toast.error(getApiErrorMessage(error as Parameters<typeof getApiErrorMessage>[0]));
    } finally {
      setBusy(false);
    }
  };
  const url = `/api/staff/${member.id}`;
  const save = (e: FormEvent) => {
    e.preventDefault();
    run(() => axios.patch(url, { fullName: form.fullName, email: form.email, role: form.role }), 'Staff updated');
  };
  const link = 'text-xs font-semibold hover:underline';
  const status = member.active ? 'Deactivate' : 'Reactivate';
  const cancel = <Button size="sm" variant="secondary" disabled={busy} onClick={close}>Cancel</Button>;

  return (
    <div className="flex justify-end gap-3">
      <button type="button" className={`${link} text-[#2F5BEA]`} onClick={() => { setForm(member); setOpen('edit'); }}>Edit</button>
      <button type="button" className={`${link} text-[#B54708]`} onClick={() => setOpen('status')}>{status}</button>
      <button type="button" className={`${link} text-[#DC2626]`} onClick={() => setOpen('delete')}>Delete</button>

      {open === 'edit' && (
        <Modal title="Edit staff" onClose={close}
          footer={<>{cancel}<Button size="sm" type="submit" form={`staff-${member.id}`} isLoading={busy} loadingText="Saving">Save changes</Button></>}>
          <form id={`staff-${member.id}`} onSubmit={save} className="space-y-3 text-left">
            <Input label="Full name" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}
              options={ROLES.map((r) => ({ value: r, label: roleLabel(r) }))} />
          </form>
        </Modal>
      )}
      {(open === 'status' || open === 'delete') && (
        <Modal title={`${open === 'delete' ? 'Delete' : status} ${member.fullName}?`} onClose={close}
          footer={<>{cancel}
            <Button size="sm" variant={open === 'delete' || member.active ? 'danger' : 'primary'} isLoading={busy} loadingText="Saving"
              onClick={() => (open === 'delete'
                ? run(() => axios.delete(url), 'Staff deleted')
                : run(() => axios.patch(url, { active: !member.active }), `Account ${member.active ? 'deactivated' : 'reactivated'}`))}>
              {open === 'delete' ? 'Delete' : status}
            </Button>
          </>}>
          <p className="text-left text-[13px] text-[#5B6475]">
            {open === 'delete' ? 'This cannot be undone.' : member.active ? 'They will not be able to sign in.' : 'They will be able to sign in again.'}
          </p>
        </Modal>
      )}
    </div>
  );
}
