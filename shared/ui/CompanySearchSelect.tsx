'use client';

import { useEffect, useState } from 'react';
import SearchableSelect from './SearchableSelect';
import { useSearchCompanies } from '@/features/company/hooks/useSearchCompanies';

interface Props {
  customerId?: number;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  /** Name of the already saved choice, shown before any search returns it. */
  selectedName?: string;
  error?: string;
  /** Text for the "clear" row, e.g. "+ New company". */
  clearLabel?: string;
}

/** Asks the server for 10 matches at a time, so thousands of companies are fine. */
export default function CompanySearchSelect({ customerId, selectedName, onChange, ...props }: Props) {
  const [text, setText] = useState('');
  const [query, setQuery] = useState({ search: '', page: 1 });
  useEffect(() => {
    const timer = setTimeout(() => setQuery({ search: text.trim(), page: 1 }), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const results = useSearchCompanies({ customerId, search: query.search || undefined, page: query.page, limit: 10 });
  const [picked, setPicked] = useState('');

  const options = (results.data?.content ?? []).map((c) => ({ value: String(c.id), label: `${c.name}` }));

  return (
    <SearchableSelect
      {...props}
      label="Company"
      searchPlaceholder="Search company name"
      options={options}
      onChange={(value) => {
        setPicked(options.find((o) => o.value === value)?.label ?? '');
        onChange(value);
      }}
      selectedText={picked || selectedName}
      onSearch={setText}
      page={query.page}
      totalPages={results.data?.totalPages ?? 1}
      onPageChange={(page) => setQuery((q) => ({ ...q, page }))}
    />
  );
}
