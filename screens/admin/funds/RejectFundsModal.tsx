'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import Modal from '@/shared/ui/Modal';
import Textarea from '@/shared/ui/Textarea';
import { productionOrderApi } from '@/shared/api/productionApi';
import { getApiErrorMessage, type ApiError } from '@/shared/utils/apiError';

export default function RejectFundsModal({ id, onClose }: { id: number; onClose: () => void }) {
  const [reason, setReason] = useState('');
  const client = useQueryClient();
  const reject = useMutation({
    mutationFn: () => productionOrderApi.rejectFunds(id, reason.trim()),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['production-orders'] });
      toast.success('Bill of materials rejected');
      onClose();
    },
    onError: (error: ApiError) => toast.error(getApiErrorMessage(error)),
  });

  return (
    <Modal title="Reject this bill of materials?" description={`Order #${id} goes back to the production manager.`}
      onClose={() => !reject.isPending && onClose()}
      footer={
        <>
          <Button size="sm" variant="secondary" disabled={reject.isPending} onClick={onClose}>Cancel</Button>
          <Button size="sm" variant="danger" disabled={!reason.trim()} isLoading={reject.isPending}
            loadingText="Rejecting" onClick={() => reject.mutate()}>
            Reject
          </Button>
        </>
      }>
      <Textarea label="Reason for rejecting" autoFocus maxLength={500} value={reason}
        onChange={(e) => setReason(e.target.value)} />
    </Modal>
  );
}
