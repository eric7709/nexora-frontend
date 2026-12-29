'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import Modal from '@/shared/ui/Modal';
import Textarea from '@/shared/ui/Textarea';
import { productionOrderApi } from '@/shared/api/productionApi';
import { getApiErrorMessage, type ApiError } from '@/shared/utils/apiError';

export default function RejectOrderModal({ id, onClose }: { id: number; onClose: () => void }) {
  const [reason, setReason] = useState('');
  const client = useQueryClient();
  const reject = useMutation({
    mutationFn: () => productionOrderApi.reject(id, reason.trim()),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['production-orders'] });
      toast.success('Order rejected');
      onClose();
    },
    onError: (error: ApiError) => toast.error(getApiErrorMessage(error)),
  });

  return (
    <Modal title={`Reject order #${id}`} description="The reason is saved on the order." onClose={onClose}
      footer={
        <>
          <Button size="sm" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button size="sm" variant="danger" disabled={!reason.trim()} isLoading={reject.isPending}
            loadingText="Rejecting" onClick={() => reject.mutate()}>
            Reject order
          </Button>
        </>
      }>
      <Textarea label="Why are you rejecting it?" autoFocus maxLength={500} value={reason}
        onChange={(e) => setReason(e.target.value)} />
    </Modal>
  );
}
