import Button from '@/shared/ui/Button';
import Modal from '@/shared/ui/Modal';

interface Props {
  name: string;
  note: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDelete({ name, note, busy, onCancel, onConfirm }: Props) {
  return (
    <Modal title={`Delete ${name}?`} onClose={onCancel}
      footer={
        <>
          <Button size="sm" variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button size="sm" variant="danger" isLoading={busy} loadingText="Deleting…" onClick={onConfirm}>Delete</Button>
        </>
      }>
      <p className="text-[13px] text-[#5B6475]">{note} This cannot be undone.</p>
    </Modal>
  );
}
