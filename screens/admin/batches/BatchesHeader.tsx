import { CARD } from '../orders/format';

export default function BatchesHeader({ total }: { total?: number }) {
  return (
    <header className={`${CARD} p-5`}>
      <h1 className="text-[24px] font-extrabold tracking-tight text-[#14213D]">Batches</h1>
      <p className="mt-1 text-[13px] text-[#5B6475]">
        Follow each production batch{total !== undefined && ` (${total} total)`}.
      </p>
    </header>
  );
}
