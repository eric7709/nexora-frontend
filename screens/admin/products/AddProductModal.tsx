'use client';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Modal from '@/shared/ui/Modal';
import Select from '@/shared/ui/Select';
import { useSearchCategories } from '@/features/category/hooks/useSearchCategories';
import { useSearchCompanies } from '@/features/company/hooks/useSearchCompanies';
import { useUpdateProduct } from '@/features/product/hooks/useChangeProduct';
import type { ProductResponseDTO } from '@/features/product/types';
import type { Measurement, ProductForm } from '@/features/enums/types';
import { useCreateProduct } from '@/features/product/hooks/useCreateProduct';
import { getApiErrorMessage } from '@/shared/utils/apiError';

const FIELD = '!h-10 !text-[13px]';

export default function AddProductModal({ product, onClose }: { product?: ProductResponseDTO; onClose: () => void }) {
  const [productName, setProductName] = useState(product?.productName ?? '');
  const [companyId, setCompanyId] = useState(String(product?.companyId ?? ''));
  const [categoryId, setCategoryId] = useState(String(product?.categoryId ?? ''));
  const [nafdacNumber, setNafdacNumber] = useState(product?.nafdacNumber ?? '');
  const [unit, setUnit] = useState(String(product?.unit ?? ''));
  const [price, setPrice] = useState(String(product?.price ?? ''));
  const [measurement, setMeasurement] = useState<string>(product?.measurement ?? 'G');
  const [form, setForm] = useState<string>(product?.form ?? '');
  const [submitted, setSubmitted] = useState(false);
  const companies = useSearchCompanies({ limit: 200 });
  const categories = useSearchCategories({ limit: 200 });
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const busy = create.isPending || update.isPending;

  const toOptions = (rows: { id: number; name: string }[] = []) =>
    rows.map((r) => ({ value: String(r.id), label: r.name }));
  const nameError = submitted && !productName.trim() ? 'Enter a product name.' : undefined;
  const companyError = submitted && !companyId ? 'Choose a company.' : undefined;

  const unitError = submitted && !(Number(unit) > 0) ? 'Enter a size.' : undefined;
  const priceError = submitted && (price === '' || Number(price) < 0) ? 'Enter a price.' : undefined;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!productName.trim() || !companyId || !(Number(unit) > 0) || price === '' || Number(price) < 0 || busy) return;
    const body = { productName: productName.trim(), companyId: Number(companyId), categoryId: categoryId ? Number(categoryId) : undefined,
      nafdacNumber: nafdacNumber.trim() || null, unit: Number(unit), price: Number(price),
      measurement: measurement as Measurement, form: (form || null) as ProductForm | null };
    const options = {
        onSuccess: () => {
          toast.success(`${body.productName} saved`);
          onClose();
        },
        onError: (error: unknown) => toast.error(getApiErrorMessage(error)),
    };
    if (product) update.mutate({ id: product.id, body }, options);
    else create.mutate(body, options);
  };

  return (
    <Modal title={product ? 'Edit product' : 'Add product'} description="Name it and say which company it belongs to." onClose={onClose}
      footer={
        <>
          <Button size="sm" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button size="sm" type="submit" form="add-product" isLoading={busy} loadingText="Saving…">
            {product ? 'Save changes' : 'Add product'}
          </Button>
        </>
      }>
      <form id="add-product" onSubmit={submit} noValidate className="space-y-3">
        <Input label="Product name" autoFocus maxLength={180} value={productName} error={nameError}
          className={FIELD} onChange={(e) => setProductName(e.target.value)} />
        <Select label="Company" value={companyId} error={companyError} className={FIELD}
          options={[{ value: '', label: companies.isPending ? 'Loading…' : 'Select a company' }, ...toOptions(companies.data?.content)]}
          hint={companies.data && !companies.data.content.length ? 'No companies yet. A product needs one.' : undefined}
          onChange={(e) => setCompanyId(e.target.value)} />
        <Select label="Category (optional)" value={categoryId} className={FIELD}
          options={[{ value: '', label: 'No category' }, ...toOptions(categories.data?.content)]}
          onChange={(e) => setCategoryId(e.target.value)} />
        <Input label="NAFDAC number (optional)" maxLength={50} value={nafdacNumber} className={FIELD}
          onChange={(e) => setNafdacNumber(e.target.value)} />
        <Select label="Form (optional)" value={form} className={FIELD}
          options={[{ value: '', label: 'Not set' }, ...['CAPSULE', 'TABLET', 'LIQUID', 'POWDER', 'SACHET'].map((v) => ({ value: v, label: v.toLowerCase() }))]}
          onChange={(e) => setForm(e.target.value)} />
        <Input label="Size" type="number" min="0.001" step="any" value={unit} error={unitError} className={FIELD}
          onChange={(e) => setUnit(e.target.value)} />
        <Select label="Measurement" value={measurement} className={FIELD}
          options={['G', 'KG', 'ML', 'L'].map((v) => ({ value: v, label: v.toLowerCase() }))}
          onChange={(e) => setMeasurement(e.target.value)} />
        <Input label="Price per unit (₦)" type="number" min="0" step="any" value={price} error={priceError} className={FIELD}
          onChange={(e) => setPrice(e.target.value)} />
        {(companies.isError || categories.isError) && (
          <p role="alert" className="text-xs text-[#B42318]">Some options could not load. Close this and try again.</p>
        )}
      </form>
    </Modal>
  );
}
