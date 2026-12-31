'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useMutation, useQuery } from '@tanstack/react-query';
import axios from '@/shared/utils/axiosInstance';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD } from '../orders/format';
import CustomerLink from '@/shared/ui/CustomerLink';

type Alert = { orderId: number; customerId: number; customer: string; step: string; level: 'LATE' | 'DUE_SOON' | 'STUCK'; reason: string };
const LEVELS = {
  LATE: ['Late', 'bg-[#FEF3F2] text-[#B42318]'],
  DUE_SOON: ['Due soon', 'bg-[#FFFAEB] text-[#B54708]'],
  STUCK: ['Stuck', 'bg-[#EEF2FF] text-[#2F5BEA]'],
};
const EXAMPLES: Record<string, string[]> = {
  Sales: [
    'Compare sales people for last month',
    'Who sold the most this month?',
    'Who sold the least this month?',
    'What is the total value of orders today?',
    'What is the total value of orders this week?',
    'What is the total value of orders this month?',
    'Compare this month’s sales with last month’s',
    'Compare sales people for this year',
    'What is the average order value this month?',
    'Which orders have no sales person recorded?',
  ],
  Customers: [
    'Who still owes us money?',
    'How much are customers owing in total?',
    'Which customer owes the most?',
    'Who are our biggest customers this year?',
    'Which sales person has the most unpaid balance?',
    'Which orders this month are fully paid?',
    'Which orders from last month still have a balance?',
    'How much of this month’s order value has been paid?',
  ],
  Money: [
    'How much money came in today?',
    'How much money came in this week?',
    'How much money came in this month?',
    'How much did we pay out this month?',
    'Compare money in and out for last month',
    'Compare money received this month and last month',
    'How much was sent out for materials this month?',
    'How much came in from delivery payments this month?',
    'How much did we pay couriers this month?',
  ],
  Spending: [
    'How much did we spend on airtime this month?',
    'How much did we spend on transport this month?',
    'How much did we spend on supplies this month?',
    'How much did we refund to staff this month?',
    'Which fund requests are still pending?',
    'How many fund requests were rejected this month?',
    'Which staff requested the most money this month?',
    'Compare staff spending this month and last month',
    'What were the biggest fund requests this month?',
  ],
  Orders: [
    'Which orders are stuck?',
    'Which orders are late?',
    'Which orders are due soon?',
    'Which orders are in production now?',
    'Which orders are waiting for payment?',
    'Which orders are waiting for a work order?',
    'Which orders were delivered this month?',
    'Which orders were rejected this month?',
    'How many orders did we get this week?',
    'Which products were ordered this month?',
    'Which orders came in today?',
    'What should I follow up on today?',
  ],
};

export default function InsightsScreen() {
  const [question, setQuestion] = useState('');
  const [topic, setTopic] = useState('Sales');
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
        {ask.error && <p role="alert" className="text-[12px] text-[#B42318]">{getApiErrorMessage(ask.error)}</p>}
        {ask.data && !ask.isPending && (
          <div aria-live="polite" className="rounded-lg bg-[#F8F9FA] p-4">
            <p className="whitespace-pre-wrap text-[13px] text-[#14213D]">{ask.data}</p>
            <p className="mt-2 text-[11px] text-[#8A94A6]">Written by AI. Check important figures before acting.</p>
          </div>
        )}

        <div className="border-t border-[#EDF0F5] pt-3">
          <div role="group" aria-label="Question topics" className="flex gap-1 overflow-x-auto">
            {Object.keys(EXAMPLES).map((name) => (
              <button key={name} type="button" aria-pressed={topic === name} onClick={() => setTopic(name)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold ${topic === name ? 'bg-[#2F5BEA] text-white' : 'text-[#5B6475] hover:bg-[#F2F5FF]'}`}>
                {name}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {EXAMPLES[topic].map((text) => (
              <Button key={text} size="sm" variant="secondary" disabled={ask.isPending} onClick={() => send(text)}>{text}</Button>
            ))}
          </div>
        </div>
      </section>

      <section className={`${CARD} p-5`}>
        <h2 className="text-[16px] font-bold text-[#14213D]">Delay warnings</h2>
        {delays.error && <p role="alert" className="mt-2 text-[12px] text-[#B42318]">{getApiErrorMessage(delays.error)}</p>}
        {delays.isPending && <p className="mt-2 text-[12px] text-[#8A94A6]">Loading…</p>}
        {delays.data?.length === 0 && <p className="mt-2 text-[12px] text-[#8A94A6]">No orders are late or stuck.</p>}
        <ul className="divide-y divide-[#EDF0F5]">
          {delays.data?.map((a) => (
            <li key={a.orderId}>
              <div className="relative flex items-center justify-between gap-3 py-3 hover:bg-[#F8F9FF]">
                <div>
                  <p className="text-[13px] font-semibold text-[#14213D]"><Link href={`/orders/${a.orderId}`} className="after:absolute after:inset-0">Order #{a.orderId}</Link>, <CustomerLink id={a.customerId}>{a.customer}</CustomerLink></p>
                  <p className="text-[11px] text-[#667085]">{a.reason}. Now at: {a.step}.</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${LEVELS[a.level][1]}`}>{LEVELS[a.level][0]}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
