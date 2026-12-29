'use client';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Modal from '@/shared/ui/Modal';
import Textarea from '@/shared/ui/Textarea';
import { useUpdateCategory } from '@/features/category/hooks/useChangeCategory';
import type { CategoryResponseDTO } from '@/features/category/types';
import { useCreateCategory } from '@/features/category/hooks/useCreateCategory';
import { getApiErrorMessage } from '@/shared/utils/apiError';

export default function AddCategoryModal({ category, onClose }: { category?: CategoryResponseDTO; onClose: () => void }) {
  const [name, setName] = useState(category?.name ?? '');
  const [description, setDescription] = useState(category?.description ?? '');
  const [error, setError] = useState('');
  const create = useCreateCategory();
  const update = useUpdateCategory();
  const busy = create.isPending || update.isPending;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!name.trim()) return setError('Enter a category name.');
    const body = { name: name.trim(), description: description.trim() };
    const options = {
        onSuccess: () => {
          toast.success(`${body.name} saved`);
          onClose();
        },
        onError: (err: unknown) => setError(getApiErrorMessage(err)),
    };
    if (category) update.mutate({ id: category.id, body }, options);
    else create.mutate(body, options);
  };

  return (
    <Modal title={category ? 'Edit category' : 'Add category'} description="Categories group similar products." onClose={onClose}
      footer={
        <>
          <Button size="sm" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button size="sm" type="submit" form="add-category" isLoading={busy} loadingText="Saving…">
            {category ? 'Save changes' : 'Add category'}
          </Button>
        </>
      }>
      <form id="add-category" onSubmit={submit} noValidate className="space-y-3">
        <Input label="Name" autoFocus maxLength={120} value={name} error={error || undefined} className="!h-10 !text-[13px]"
          onChange={(e) => { setName(e.target.value); setError(''); }} />
        <Textarea label="Description (optional)" rows={3} value={description} className="!min-h-20 !text-[13px]"
          onChange={(e) => setDescription(e.target.value)} />
      </form>
    </Modal>
  );
}
