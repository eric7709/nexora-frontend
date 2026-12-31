'use client';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import Button from '@/shared/ui/Button';
import SearchInput from '@/shared/ui/SearchInput';
import { useCurrentStaff } from '@/features/auth/hooks/useCurrentStaff';
import { FUND_STATUSES, FUND_TYPES, useFundRequests, type FundRequest, type FundStatus, type FundType } from '@/features/fundRequest';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD, money, ACTION_WIDTH } from '../orders/format';
import FilterDropdown from '../products/FilterDropdown';
import ProductsPagination from '../products/ProductsPagination';
import NewFundRequestModal from './NewFundRequestModal';
import RespondModal from './RespondModal';
import { useFundRequestFilters } from './useFundRequestFilters';
import FundRequestDetailsModal from './FundRequestDetailsModal';

const LABEL = 'mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8A94A6]';
const DATE = 'h-9 w-full rounded-lg border border-[#EDF0F5] bg-white px-3 text-[12px] text-[#14213D] outline-none focus:ring-2 focus:ring-[#2F5BEA]/15';
const LINK = 'block font-semibold text-[#2F5BEA] hover:underline';
const TONES: Record<FundStatus, string> = {
  PENDING: 'bg-[#FFFAEB] text-[#B54708]',
  PAID: 'bg-[#ECFDF3] text-[#067647]',
  REJECTED: 'bg-[#FEF3F2] text-[#B42318]',
};
const options = (all: string, labels: Record<string, string>) =>
  [{ value: '', label: all }, ...Object.entries(labels).map(([value, label]) => ({ value, label }))];

export default function FundRequestsScreen() {
  const me = useCurrentStaff().data;
  const reviewer = me?.role === 'MD' || me?.role === 'ACCOUNTANT';
  const [adding, setAdding] = useState(false);
  const [answering, setAnswering] = useState<FundRequest | null>(null);
  const [viewing, setViewing] = useState<FundRequest | null>(null);
  const { filters, update, clear } = useFundRequestFilters();
  const query = useFundRequests({
    page: filters.page,
    limit: filters.limit,
    search: filters.search || undefined,
    type: (filters.type || undefined) as FundType | undefined,
    status: (filters.status || undefined) as FundStatus | undefined,
    fromDate: filters.fromDate || undefined,
    toDate: filters.toDate || undefined,
  });
  const rows = query.data?.content ?? [];
  const dirty = filters.search || filters.type || filters.status || filters.fromDate || filters.toDate;
  const canAnswer = (r: FundRequest) =>
    reviewer && r.status === 'PENDING' && (me?.role === 'MD' || r.requesterId !== me?.staffId);

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <header className={`${CARD} flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center`}>
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Fund requests</h1>
          <p className="mt-1 text-[13px] text-[#5B6475]">
            {reviewer ? 'Airtime, refunds and other money staff are asking for.' : 'Ask for airtime, a refund or other money.'}
          </p>
        </div>
        <Button size="sm" className="!rounded-lg" leftIcon={<Plus size={14} />} onClick={() => setAdding(true)}>Request funds</Button>
      </header>

      <div className={CARD}>
        <section aria-label="Filter fund requests" className="flex flex-wrap items-end gap-3 rounded-t-xl border-b border-[#E6E9F0] bg-[#F8F9FA] p-4">
          <div className="w-full sm:min-w-64 sm:flex-[2]">
            <span className={LABEL}>Search</span>
            <SearchInput label="Search fund requests" placeholder="Name, reason or reference" className="w-full"
              value={filters.search} onChange={(search) => update({ search })} />
          </div>
          <div className="w-full sm:min-w-40 sm:flex-1">
            <span className={LABEL}>Type</span>
            <FilterDropdown label="Type" value={filters.type} options={options('All types', FUND_TYPES)} onChange={(type) => update({ type })} />
          </div>
          <div className="w-full sm:min-w-40 sm:flex-1">
            <span className={LABEL}>Status</span>
            <FilterDropdown label="Status" value={filters.status} options={options('All statuses', FUND_STATUSES)} onChange={(status) => update({ status })} />
          </div>
          {(['fromDate', 'toDate'] as const).map((key) => (
            <label key={key} className="w-full sm:min-w-36 sm:flex-1">
              <span className={LABEL}>{key === 'fromDate' ? 'Date from' : 'Date to'}</span>
              <input type="date" className={DATE} value={filters[key]} onChange={(e) => update({ [key]: e.target.value })} />
            </label>
          ))}
          {dirty && <Button size="sm" variant="ghost" onClick={clear}>Clear</Button>}
        </section>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-[13px]">
            <thead className="border-b border-[#E6E9F0] text-[10px] uppercase tracking-wider text-[#8A94A6]">
              <tr>
                {['Date', 'Staff', 'Request', 'Amount', 'Status', 'Receipts', ''].map((h) => (
                  <th key={h} className="px-5 py-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F5] align-top">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-[#F8F9FF]">
                  <td className="px-5 py-3 text-[12px]">{new Date(r.createdAt).toLocaleDateString('en-NG')}</td>
                  <td className="px-5 py-3 font-semibold text-[#14213D]">{r.requesterName}</td>
                  <td className="px-5 py-3">
                    <button type="button" title={r.description} onClick={() => setViewing(r)} className="block w-64 text-left">
                      <span className="block font-semibold text-[#14213D]">{FUND_TYPES[r.type]}</span>
                      <span className="block truncate text-[12px] text-[#5B6475] hover:text-[#2F5BEA] hover:underline">{r.description}</span>
                    </button>
                  </td>
                  <td className="px-5 py-3 font-semibold text-[#14213D]">{money(r.amount)}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${TONES[r.status]}`}>{FUND_STATUSES[r.status]}</span>
                    {r.rejectionReason && <p className="mt-1 text-[11px] text-[#B42318]">{r.rejectionReason}</p>}
                  </td>
                  <td className="px-5 py-3 text-[12px]">
                    {r.proofUrl && <a href={r.proofUrl} target="_blank" rel="noreferrer" className={LINK}>Staff receipt</a>}
                    {r.receiptUrl && <a href={r.receiptUrl} target="_blank" rel="noreferrer" className={LINK}>Payment receipt</a>}
                    {!r.proofUrl && !r.receiptUrl && <span className="text-[#8A94A6]">None</span>}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {canAnswer(r) && <Button size="sm" variant="secondary" className={ACTION_WIDTH} onClick={() => setAnswering(r)}>Respond</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <p className="p-8 text-center text-[13px] text-[#8A94A6]">
            {query.error ? getApiErrorMessage(query.error) : query.isPending ? 'Loading…' : dirty ? 'No requests match these filters.' : 'No fund requests yet.'}
          </p>
        )}
        {query.data && query.data.totalElements > 0 && (
          <ProductsPagination noun="requests" data={query.data} onPageChange={(page) => update({ page })}
            onLimitChange={(limit) => update({ limit })} />
        )}
      </div>

      {adding && <NewFundRequestModal onClose={() => setAdding(false)} />}
      {answering && <RespondModal request={answering} onClose={() => setAnswering(null)} />}
      {viewing && <FundRequestDetailsModal request={viewing} onClose={() => setViewing(null)} />}
    </main>
  );
}