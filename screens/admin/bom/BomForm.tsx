'use client';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { bomApi } from '@/shared/api/productionApi';
import type { BillOfMaterialsResponse, SaveBillOfMaterialsRequest } from '@/features/billOfMaterials/types';
import { useCreateMaterialRequest } from '@/features/money';
import Button from '@/shared/ui/Button';
import { useSaveBillOfMaterials } from '@/features/billOfMaterials/hooks/useSaveBillOfMaterials';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { CARD } from '../orders/format';
import { useMaterialPrices } from '../materialPrices/useMaterialPrices';
import FilterDropdown from '../products/FilterDropdown';

const UNITS = [
  ['Weight', ['mg', 'g', 'kg', 'tonne']],
  ['Volume', ['ml', 'cl', 'L']],
  ['Length', ['mm', 'cm', 'm']],
  ['Count and packaging', ['pcs', 'pack', 'box', 'carton', 'bag', 'sachet', 'bottle', 'roll', 'drum']],
] as const;
const KNOWN_UNITS: string[] = UNITS.flatMap(([, units]) => [...units]);
const CONTROL = 'h-10 w-full rounded-lg border border-[#EDF0F5] bg-white px-3 text-[13px] outline-none focus:border-[#8FA8F4]';

const EMPTY = { materialName: '', quantity: '', unit: '', cost: '' };
const FIELDS = [['materialName', 'Material'], ['quantity', 'Quantity'], ['unit', 'Unit'], ['cost', 'Unit cost (₦)']] as const;

interface Props {
  orderId: number;
  /** Given when editing a saved list. */
  bom?: BillOfMaterialsResponse;
  /** Adds materials after the money was sent, as a new request to the accountant. */
  extra?: boolean;
  /** The accountant already has this list, so saving only updates it. */
  sent?: boolean;
  /** Opens an edited list with a blank line ready. */
  addLine?: boolean;
  onDone?: () => void;
}

export default function BomForm({ orderId, bom, extra, sent, addLine, onDone }: Props) {
  const [lines, setLines] = useState(() => {
    if (!bom) return [EMPTY];
    const saved = bom.items.map((i) => ({
      materialName: i.materialName, quantity: String(i.quantity), unit: i.unit, cost: String(i.estimatedUnitCost ?? 0),
    }));
    return addLine ? [...saved, EMPTY] : saved;
  });
  const create = useSaveBillOfMaterials();
  const client = useQueryClient();
  const update = useMutation({
    mutationFn: (body: SaveBillOfMaterialsRequest) => bomApi.update(bom!.id, body),
    onSuccess: () => Promise.all([
      client.invalidateQueries({ queryKey: ['billOfMaterials'] }),
      client.invalidateQueries({ queryKey: ['production-orders'] }),
    ]),
  });
  const save = bom ? update : create;
  const request = useCreateMaterialRequest();
  const prices = useMaterialPrices().data ?? [];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (lines.some((l) => !l.unit)) return void toast.error('Select a unit for every material.');
    const items = lines.map((l) => ({
      materialName: l.materialName.trim(), quantity: Number(l.quantity),
      unit: l.unit.trim(), estimatedUnitCost: Number(l.cost),
    }));
    if (extra) {
      return void request.mutate({ productionOrderId: orderId, items }, {
        onSuccess: () => { toast.success('Sent to accountant'); onDone?.(); },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      });
    }
    save.mutate(
      {
        productionOrderId: orderId,
        notes: bom?.notes ?? '',
        items,
      },
      {
        onSuccess: () => {
          toast.success(sent ? 'Changes saved' : 'Sent to accountant');
          onDone?.();
        },
        onError: (error: unknown) => toast.error(getApiErrorMessage(error)),
      },
    );
  };

  return (
    <form onSubmit={submit} className={`${CARD} space-y-4 p-5`}>
      <h2 className="text-[14px] font-bold text-[#14213D]">{extra ? 'Additional materials' : bom ? 'Edit bill of materials' : 'New bill of materials'}</h2>
      {lines.map((line, n) => (
        <fieldset key={n} className="rounded-xl border border-[#EDF0F5] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold text-[#14213D]">Material {n + 1}</span>
            {lines.length > 1 && (
              <button type="button" className="text-xs font-semibold text-[#DC2626] hover:underline"
                onClick={() => setLines(lines.filter((_, i) => i !== n))}>Remove</button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FIELDS.map(([key, label]) => {
              const numeric = key === 'quantity' || key === 'cost';
              const set = (value: string) => setLines((all) => all.map((l, i) => {
                if (i !== n) return l;
                const saved = key === 'materialName' ? prices.find((p) => p.name.toLowerCase() === value.trim().toLowerCase()) : undefined;
                return { ...l, [key]: value, ...(saved && { unit: saved.unit, cost: String(saved.unitCost) }) };
              }));
              const title = <span className="mb-1.5 block text-xs font-medium text-[#475467]">{label}</span>;
              // Not a <label>: clicks inside the dropdown's list would be passed to its button.
              return key === 'unit' ? (
                <div key={key} className="min-w-0">
                  {title}
                  <FilterDropdown tall up label="Unit" value={line.unit} onChange={set}
                    options={[
                      { value: '', label: 'Select unit' },
                      // Keeps a unit typed before this was a dropdown.
                      ...(line.unit && !KNOWN_UNITS.includes(line.unit) ? [{ value: line.unit, label: line.unit }] : []),
                      ...KNOWN_UNITS.map((unit) => ({ value: unit, label: unit })),
                    ]} />
                </div>
              ) : (
                <label key={key} className="block min-w-0">
                  {title}
                  <input required value={line[key]} list={key === 'materialName' ? 'material-names' : undefined}
                    type={numeric ? 'number' : 'text'} step="any" min={key === 'quantity' ? '0.001' : '0'}
                    onChange={(e) => set(e.target.value)} className={CONTROL} />
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      <datalist id="material-names">{prices.map((p) => <option key={p.id} value={p.name} />)}</datalist>
      <div className="flex justify-between pt-2">
        <Button size="sm" variant="secondary" onClick={() => setLines([...lines, EMPTY])}>Add material</Button>
        <div className="flex gap-2">
        {(bom || extra) && <Button size="sm" variant="secondary" onClick={onDone}>Cancel</Button>}
        <Button size="sm" type="submit" isLoading={save.isPending || request.isPending} loadingText={sent ? 'Saving' : 'Sending'}>{sent ? 'Save changes' : 'Send to accountant'}</Button>
        </div>
      </div>
    </form>
  );
}
