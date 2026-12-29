import type { BatchStatus } from '@/features/enums/types';
import { text } from '../orders/format';

const TONE: Record<BatchStatus, string> = {
  CREATED: 'bg-[#F1F3F9] text-[#5B6475]',
  IN_PRODUCTION: 'bg-[#FFFAEB] text-[#B54708]',
  COMPLETED: 'bg-[#ECFDF3] text-[#067647]',
  CANCELLED: 'bg-[#FEF3F2] text-[#B42318]',
};

export default function BatchStatusBadge({ status }: { status: BatchStatus }) {
  return <span className={`whitespace-nowrap rounded px-2 py-0.5 text-[10px] font-bold ${TONE[status]}`}>{text(status)}</span>;
}
