'use client';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2, UserCheck, UserX } from 'lucide-react';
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

export type Member = { id: number; fullName: string; email: string; role: StaffRole; active: boolean; birthMonth: number | null; birthDay: number | null };

const FIELD = '!h-9 !text-[12px]';
const ICON = 'flex h-7 w-7 items-center justify-center rounded-md text-white hover:opacity-85';

export default function StaffActions({ member }: { member: Member }) {
  const [open, setOpen] = useState<'edit' | 'status' | 'delete'>();
  const [form, setForm] = useState(member);
  const [birthday, setBirthday] = useState({ month: '', day: '' });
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
    if (halfBirthday(birthday.month, birthday.day)) return void toast.error('Choose both the birthday month and day.');
    // Zero for both removes a saved birthday.
    run(() => axios.patch(url, { fullName: form.fullName, email: form.email, role: form.role,
      birthMonth: Number(birthday.month), birthDay: Number(birthday.day) }), 'Staff updated');
  };
  const status = member.active ? 'Deactivate' : 'Reactivate';
  const cancel = <Button size="sm" variant="secondary" disabled={busy} onClick={close}>Cancel</Button>;

  return (
    <div className="flex justify-end gap-1">
      <button type="button" aria-label={`Edit ${member.fullName}`} title="Edit" className={`${ICON} bg-[#16A34A]`}
        onClick={() => { setForm(member); setBirthday({ month: String(member.birthMonth ?? ''), day: String(member.birthDay ?? '') }); setOpen('edit'); }}>
        <Pencil size={14} />
      </button>
      <button type="button" aria-label={`${status} ${member.fullName}`} title={status}
        className={`${ICON} ${member.active ? 'bg-[#B54708]' : 'bg-[#2F5BEA]'}`} onClick={() => setOpen('status')}>
        {member.active ? <UserX size={14} /> : <UserCheck size={14} />}
      </button>
      <button type="button" aria-label={`Delete ${member.fullName}`} title="Delete" className={`${ICON} bg-[#DC2626]`}
        onClick={() => setOpen('delete')}>
        <Trash2 size={14} />
      </button>

      {open === 'edit' && (
        <Modal title="Edit staff" onClose={close}
          footer={<>{cancel}<Button size="sm" type="submit" form={`staff-${member.id}`} isLoading={busy} loadingText="Saving">Save changes</Button></>}>
          <form id={`staff-${member.id}`} onSubmit={save} className="space-y-3 text-left">
            <Input className={FIELD} label="Full name" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <Input className={FIELD} label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Select className={FIELD} label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}
              options={ROLES.map((r) => ({ value: r, label: roleLabel(r) }))} />
            <BirthdayFields className={FIELD} month={birthday.month} day={birthday.day} onChange={(month, day) => setBirthday({ month, day })} />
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
