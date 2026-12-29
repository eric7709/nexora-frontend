'use client';

import { useEffect, useState } from 'react';
import SearchableSelect from './SearchableSelect';
import { useSearchCustomers } from '@/features/customer/hooks/useSearchCustomers';

interface Props {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  /** Name of the saved customer, shown before any search returns it. */
  selectedName?: string;
  error?: string;
  /** Text for the "clear" row, e.g. "No customer". */
  clearLabel?: string;
}

/** Asks the server for 10 matches at a time. */
export default function CustomerSearchSelect({ selectedName, onChange, ...props }: Props) {
  const [text, setText] = useState('');
  const [query, setQuery] = useState({ search: '', page: 1 });
  const [picked, setPicked] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setQuery({ search: text.trim(), page: 1 }), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const results = useSearchCustomers({ search: query.search || undefined, page: query.page, limit: 10 });
  const options = (results.data?.content ?? []).map((c) => ({
    value: String(c.id),
    label: `${c.fullName} (${c.phone ?? 'no phone'})`,
  }));

  return (
    <SearchableSelect
      {...props}
      label="Customer"
      searchPlaceholder="Search name, phone or email"
      options={options}
      selectedText={picked || selectedName}
      onSearch={setText}
      onChange={(value) => {
        setPicked(options.find((o) => o.value === value)?.label ?? '');
        onChange(value);
      }}
      page={query.page}
      totalPages={results.data?.totalPages ?? 1}
      onPageChange={(page) => setQuery((q) => ({ ...q, page }))}
    />
  );
}