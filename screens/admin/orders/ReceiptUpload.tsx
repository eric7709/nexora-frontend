'use client';
import { useState, type ChangeEvent } from 'react';
import { ImageUp, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { authApi } from '@/shared/api/productionApi';

const MAX_BYTES = 5 * 1024 * 1024;

interface Props {
  label?: string;
  /** When set, uploading is locked and this explains why. */
  lockedReason?: string;
  value: string;
  onChange: (url: string) => void;
  onBusyChange: (busy: boolean) => void;
}

export default function ReceiptUpload({ value, onChange, onBusyChange, label = 'Receipt (optional)', lockedReason }: Props) {
  const [busy, setBusy] = useState(false);

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets the same file be picked again
    if (!file) return;
    if (!file.type.startsWith('image/')) return void toast.error('Choose an image file.');
    if (file.size > MAX_BYTES) return void toast.error('The image must be 5 MB or less.');

    setBusy(true);
    onBusyChange(true);
    try {
      await authApi.me(); // renews an expired login before the upload is signed
      const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
      const signed = await fetch('/api/cloudinary-signature', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      const { cloudName, fields, message } = await signed.json();
      if (!signed.ok) throw new Error(message);

      const body = new FormData();
      body.append('file', file);
      Object.entries(fields as Record<string, string>).forEach(([key, value]) => body.append(key, value));
      // Plain fetch, so the app's login token is never sent to Cloudinary.
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message);
      onChange(data.secure_url);
    } catch (error) {
      toast.error((error as Error).message || 'Upload failed. Try again.');
    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  };

  return (
    <div className="sm:col-span-full">
      <span className="mb-2 block text-xs font-medium text-[#475467]">{label}</span>
      {lockedReason ? (
        <div className="flex flex-col items-center gap-1 rounded-lg border border-dashed border-[#E5E7EB] bg-[#F5F6F9] px-3 py-6 text-center">
          <ImageUp size={20} aria-hidden className="text-[#98A2B3]" />
          <span className="text-[13px] font-semibold text-[#98A2B3]">Upload locked</span>
          <span className="text-[11px] text-[#69768C]">{lockedReason}</span>
        </div>
      ) : value ? (
        <div className="flex items-center gap-3 rounded-lg border border-[#E9ECF2] p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Uploaded receipt" className="h-16 w-16 rounded-md object-cover" />
          <a href={value} target="_blank" rel="noreferrer" className="flex-1 text-xs font-semibold text-[#2F5BEA] hover:underline">
            View receipt
          </a>
          <button type="button" onClick={() => onChange('')} aria-label="Remove receipt"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#DC2626] hover:bg-[#FEF2F2]">
            <Trash2 size={15} />
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed border-[#D5DEF7] py-6 text-center hover:bg-[#F5F8FF] focus-within:ring-4 focus-within:ring-[#2F5BEA]/10">
          {busy ? <Loader2 size={20} className="animate-spin text-[#315EE8]" /> : <ImageUp size={20} className="text-[#315EE8]" />}
          <span className="text-[13px] font-semibold text-[#14213D]">{busy ? 'Uploading…' : 'Upload receipt image'}</span>
          <span className="text-[11px] text-[#8A94A6]">JPG, PNG or WebP, up to 5 MB</span>
          <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={upload} />
        </label>
      )}
    </div>
  );
}
