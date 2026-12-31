import { Pencil, Trash2 } from 'lucide-react';

export default function RowActions({ name, onEdit, onDelete }: { name: string; onEdit: () => void; onDelete: () => void }) {
  const base = 'flex h-7 w-7 items-center justify-center rounded-md ';
  return (
    <div className="flex justify-end gap-1">
      <button type="button" onClick={onEdit} aria-label={`Edit ${name}`} title="Edit" className={`${base} hover:opacity-85`} style={{ backgroundColor: '#16A34A', color: '#FFFFFF' }}>
        <Pencil size={14} />
      </button>
      <button type="button" onClick={onDelete} aria-label={`Delete ${name}`} title="Delete" className={`${base} hover:opacity-85`} style={{ backgroundColor: '#DC2626', color: '#FFFFFF' }}>
        <Trash2 size={14} />
      </button>
    </div>
  );
}