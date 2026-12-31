'use client';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from '@/shared/utils/axiosInstance';
import Button from '@/shared/ui/Button';
import SearchInput from '@/shared/ui/SearchInput';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD } from '../orders/format';
import FilterDropdown from '../products/FilterDropdown';
import CsvUpload from '../shared/CsvUpload';
import { staffImport } from '../shared/setupImporters';
import StaffActions, { type Member } from './StaffActions';
import AddStaffModal from './AddStaffModal';
import { ROLES, roleLabel } from './roles';
import { monthName } from '@/shared/utils/birthday';

const LABEL = 'mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]';

export default function StaffScreen() {
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const { data, isPending, isError, error, refetch } = useQuery<Member[]>({
    queryKey: ['staff'],
    queryFn: () => axios.get<Member[]>('/api/staff').then((r) => r.data),
  });

  // The server sends every staff member at once, so filtering happens here.
  const term = search.trim().toLowerCase();
  const rows = (data ?? []).filter(
    (s) => (!role || s.role === role) && `${s.fullName} ${s.email}`.toLowerCase().includes(term),
  );

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center`}>
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Staff</h1>
          <p className="mt-1 text-[13px] text-[#5B6475]">
            Everyone who can sign in{data && ` (${data.length} total)`}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <CsvUpload {...staffImport} />
          <Button size="sm" className="!rounded-lg" leftIcon={<Plus size={14} />} onClick={() => setAdding(true)}>
            Add staff
          </Button>
        </div>
      </header>

      <div className={CARD}>
        <section aria-label="Filter staff" className="flex flex-col gap-3 rounded-t-xl border-b border-[#E6E9F0] bg-[#F8F9FA] p-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-md">
            <span className={LABEL}>Search</span>
            <SearchInput label="Search" placeholder="Name or email" className="w-full" value={search} onChange={setSearch} />
          </div>
          <div className="min-w-[180px]">
            <span className={LABEL}>Role</span>
            <FilterDropdown alignRight label="Role" value={role} onChange={setRole}
              options={[{ value: '', label: 'All roles' }, ...ROLES.map((r) => ({ value: r, label: roleLabel(r) }))]} />
          </div>
        </section>

        {isError ? (
          <div role="alert" className="flex flex-col items-center gap-2 px-6 py-10 text-center text-[13px] text-[#5B6475]">
            <p>{getApiErrorMessage(error, 'Staff could not be loaded.')}</p>
            <Button size="sm" variant="secondary" onClick={() => refetch()}>Try again</Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-[13px]">
              <thead className="border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]">
                <tr>
                  <th className="px-5 py-3 font-bold">Name</th>
                  <th className="px-5 py-3 font-bold">Email</th>
                  <th className="px-5 py-3 font-bold">Role</th>
                  <th className="px-5 py-3 font-bold">Birth month</th>
                  <th className="px-5 py-3 font-bold">Birthday</th>
                  <th className="px-5 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF0F5]">
                {isPending ? (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-[#5B6475]">Loading staff…</td></tr>
                ) : !rows.length ? (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-[#5B6475]">No staff match your search or role.</td></tr>
                ) : (
                  rows.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F8F9FF]">
                      <td className="px-5 py-3 font-semibold text-[#14213D]">{s.fullName}{!s.active && <span className="ml-2 text-[11px] font-medium text-[#B54708]">Deactivated</span>}</td>
                      <td className="px-5 py-3 text-[12px] text-[#5B6475]">{s.email}</td>
                      <td className="px-5 py-3 text-[12px] text-[#5B6475]">{roleLabel(s.role)}</td>
                      <td className="px-5 py-3 text-[12px] text-[#5B6475]">{monthName(s.birthMonth) ?? <span className="text-[#8B93A5]">None</span>}</td>
                      <td className="px-5 py-3 text-[12px] text-[#5B6475]">{s.birthDay ?? <span className="text-[#8B93A5]">None</span>}</td>
                      <td className="px-5 py-3"><StaffActions member={s} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {adding && <AddStaffModal onClose={() => setAdding(false)} />}
    </main>
  );
}
