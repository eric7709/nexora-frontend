'use client';
import { useState } from 'react';
import Papa from 'papaparse';
import { Upload } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import Button from '@/shared/ui/Button';
import Modal from '@/shared/ui/Modal';
import { getApiErrorMessage } from '@/shared/utils/apiError';

export type CsvRow = Record<string, string>;
export type Importer = {
  noun: string;
  columns: string[];
  required: string;
  /** Replaces the default note about which columns are required. */
  hint?: string;
  example: string[];
  /** Loads what already exists, then returns a saver that resolves to false for a duplicate. */
  prepare: () => Promise<(row: CsvRow) => Promise<boolean | string>>;
};

const MAX_ROWS = 1000;
const clean = (header: string) => header.toLowerCase().replace(/[^a-z]/g, '');

export default function CsvUpload({ noun, columns, required, hint, example, prepare }: Importer) {
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<CsvRow[]>([]);
  const [problem, setProblem] = useState('');
  const [done, setDone] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ added: number; skipped: number; failed: string[] }>();

  const [notes, setNotes] = useState<string[]>([]);
  const reset = () => { setNotes([]); setRows([]); setProblem(''); setResult(undefined); setDone(0); };
  const close = () => { if (!busy) { setOpen(false); reset(); } };

  const read = (file: File) => {
    reset();
    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: clean,
      complete: ({ data, meta }) => {
        if (!meta.fields?.includes(clean(required))) setProblem(`The file needs a “${required}” column.`);
        else if (!data.length) setProblem('The file has no rows.');
        else if (data.length > MAX_ROWS) setProblem(`Upload at most ${MAX_ROWS} rows at a time.`);
        else setRows(data);
      },
      error: (error) => setProblem(error.message),
    });
  };

  const upload = async () => {
    setBusy(true);
    const tally = { added: 0, skipped: 0, failed: [] as string[] };
    try {
      const save = await prepare();
      for (let i = 0; i < rows.length; i++) {
        // Spreadsheet row number: the header is row 1.
        try {
          const saved = await save(rows[i]);
          if (saved) tally.added++;
          else tally.skipped++;
          // A string is something the person must keep, such as an invite link.
          if (typeof saved === 'string') setNotes((all) => [...all, saved]);
        } catch (error) {
          const message = error instanceof Error ? error.message : getApiErrorMessage(error as Parameters<typeof getApiErrorMessage>[0]);
          tally.failed.push(`Row ${i + 2}: ${message}`);
        }
        setDone(i + 1);
      }
      setResult(tally);
      setRows([]);
    } catch (error) {
      setProblem(getApiErrorMessage(error as Parameters<typeof getApiErrorMessage>[0]));
    } finally {
      setBusy(false);
      client.invalidateQueries();
    }
  };

  const template = `data:text/csv;charset=utf-8,${encodeURIComponent(`${columns.join(',')}\n${example.join(',')}\n`)}`;

  return (
    <>
      <Button size="sm" variant="secondary" className="!rounded-lg" leftIcon={<Upload size={14} />} onClick={() => setOpen(true)}>Upload CSV</Button>
      {open && (
        <Modal title={`Upload ${noun}`} description={`Columns: ${columns.join(', ')}. ${hint ?? `Only “${required}” is required.`}`} onClose={close}
          footer={<>
            <Button size="sm" variant="secondary" disabled={busy} onClick={close}>{result ? 'Done' : 'Cancel'}</Button>
            {!result && <Button size="sm" disabled={!rows.length} isLoading={busy} loadingText={`${done} of ${rows.length}`} onClick={upload}>Upload {rows.length || ''} rows</Button>}
          </>}>
          <div className="space-y-3 text-[13px] text-[#5B6475]">
            <a href={template} download={`${noun}-template.csv`} className="font-semibold text-[#2F5BEA] hover:underline">Download template</a>
            <input type="file" accept=".csv,text/csv" aria-label="CSV file" disabled={busy} className="block w-full"
              onChange={(e) => { const file = e.target.files?.[0]; if (file) read(file); e.target.value = ''; }} />
            {rows.length > 0 && <p>Ready to upload. Rows found: {rows.length}.</p>}
            {problem && <p role="alert" className="text-[#B42318]">{problem}</p>}
            {notes.length > 0 && !busy && (
              <a className="block font-bold text-[#2F5BEA] underline" download={`${noun}-links.csv`}
                href={`data:text/csv;charset=utf-8,${encodeURIComponent(notes.join('\n'))}`}>Download the links now. They are not shown again.</a>
            )}
            {result && (
              <div role="status">
                <p className="font-bold text-[#14213D]">Added: {result.added} · Already there: {result.skipped} · Failed: {result.failed.length}</p>
                <ul className="mt-2 max-h-40 overflow-y-auto text-[#B42318]">{result.failed.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
