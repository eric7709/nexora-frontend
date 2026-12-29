'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useMutation, useQuery } from '@tanstack/react-query';
import axios from '@/shared/utils/axiosInstance';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD } from '../orders/format';

type Alert = { orderId: number; customer: string; step: string; level: 'LATE' | 'DUE_SOON' | 'STUCK'; reason: string };
const LEVELS = {
  LATE: ['Late', 'bg-[#FEF3F2] text-[#B42318]'],
  DUE_SOON: ['Due soon', 'bg-[#FFFAEB] text-[#B54708]'],
  STUCK: ['Stuck', 'bg-[#EEF2FF] text-[#2F5BEA]'],
};
const EXAMPLES = ['Which orders are stuck?', 'How much did we spend on airtime this month?', 'Who still owes us money?'];

export default function InsightsScreen() {
  const [question, setQuestion] = useState('');
  const delays = useQuery<Alert[]>({
    queryKey: ['delays'],
    queryFn: () => axios.get<Alert[]>('/api/insights/delays').then((r) => r.data),
  });
  const ask = useMutation({
    mutationFn: (text: string) =>
      axios.post<{ answer: string }>('/api/insights/ask', { question: text }, { timeout: 90000 }).then((r) => r.data.answer),
  });
  const send = (text: string) => {
    if (!text.trim() || ask.isPending) return;
    setQuestion(text);
    ask.mutate(text.trim());
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    send(question);
  };

  return (
    <main className="space-y-3 p-3 lg:p-4">
      <section className={`${CARD} space-y-3 p-5`}>
        <h1 className="text-[18px] font-bold text-[#14213D]">Ask your data</h1>
        <form onSubmit={submit} className="flex items-end gap-2">
          <div className="flex-1">
            <Input className="!h-9 !text-[12px]" label="Your question" maxLength={500} value={question} onChange={(e) => setQuestion(e.target.value)} />
          </div>
          <Button size="sm" type="submit" isLoading={ask.isPending} loadingText="Thinking">Ask</Button>
        </form>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((text) => (
            <Button key={text} size="sm" variant="secondary" disabled={ask.isPending} onClick={() => send(text)}>{text}</Button>
          ))}
        </div>
        {ask.error && <p role="alert" className="text-[12px] text-[#B42318]">{getApiErrorMessage(ask.error)}</p>}
        {ask.data && !ask.isPending && (
          <div aria-live="polite" className="rounded-lg bg-[#F8F9FA] p-4">
            <p className="whitespace-pre-wrap text-[13px] text-[#14213D]">{ask.data}</p>
            <p className="mt-2 text-[11px] text-[#8A94A6]">Written by AI. Check important figures before acting.</p>
          </div>
        )}
      </section>

      <section className={`${CARD} p-5`}>
        <h2 className="text-[16px] font-bold text-[#14213D]">Delay warnings</h2>
        {delays.error && <p role="alert" className="mt-2 text-[12px] text-[#B42318]">{getApiErrorMessage(delays.error)}</p>}
        {delays.isPending && <p className="mt-2 text-[12px] text-[#8A94A6]">Loading…</p>}
        {delays.data?.length === 0 && <p className="mt-2 text-[12px] text-[#8A94A6]">No orders are late or stuck.</p>}
        <ul className="divide-y divide-[#EDF0F5]">
          {delays.data?.map((a) => (
            <li key={a.orderId}>
              <Link href={`/orders/${a.orderId}`} className="flex items-center justify-between gap-3 py-3 hover:bg-[#F8F9FF]">
                <div>
                  <p className="text-[13px] font-semibold text-[#14213D]">Order #{a.orderId}, {a.customer}</p>
                  <p className="text-[11px] text-[#667085]">{a.reason}. Now at: {a.step}.</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${LEVELS[a.level][1]}`}>{LEVELS[a.level][0]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
