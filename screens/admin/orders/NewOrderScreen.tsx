'use client';
import { Children, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Building2, CheckCircle2, ClipboardList, Package, User, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import FilterDropdown from '../products/FilterDropdown';
import { dayOptions, fitDay, halfBirthday, monthOptions } from '@/shared/utils/birthday';
import ReceiptUpload from './ReceiptUpload';
import { useSalesStaff } from '@/features/money';
import { minimumFirstPayment } from './firstPayment';
import Button from '@/shared/ui/Button';
import { useSearchCustomers } from '@/features/customer/hooks/useSearchCustomers';
import { useSearchCompanies } from '@/features/company/hooks/useSearchCompanies';
import { useSearchProducts } from '@/features/product/hooks/useSearchProducts';
import { useCreateSalesOrder } from '@/features/salesOrder/hooks/useCreateSalesOrder';
import type { CustomerTitle, Measurement, ProductForm } from '@/features/enums/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';

const CONTROL =
  'h-10 w-full rounded-xl border border-[#E5EAF3] bg-white px-3.5 text-[13px] text-[#263650] outline-none transition hover:border-blue-200 focus:border-[#2563EB] focus:ring-[3px] focus:ring-[#2563EB]/10 disabled:cursor-not-allowed disabled:bg-[#F5F6F9] disabled:text-[#98A2B3]';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-[#475569]">{label}</span>
      {children}
    </label>
  );
}

const Text = ({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) => (
  <Field label={label}>
    <input className={CONTROL} {...props} />
  </Field>
);

type Option = { value: string; label: string };
const opts = (values: string[], format = (v: string) => v): Option[] =>
  values.map((v) => ({ value: v, label: format(v) }));

const Pick = ({
  label,
  ...props
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}) => (
  <div>
    <span className="mb-1.5 block text-xs font-medium text-[#475569]">{label}</span>
    <FilterDropdown label={label} {...props} />
  </div>
);

/** The main picker of a section, shown to the right of its title. */
const HeaderPick = (props: {
  label: string;
  value: string;
  options: Option[];
  disabled?: boolean;
  up?: boolean;
  onChange: (value: string) => void;
}) => (
  <div className="w-full sm:w-72">
    <FilterDropdown alignRight {...props} />
  </div>
);

const CARD =
  'rounded-2xl border border-[#E5EAF3] bg-white shadow-[0_8px_20px_-14px_rgba(38,54,80,0.16)]';

const STEP_STYLES = [
  {
    badge: 'bg-blue-50 text-[#2563EB] ring-1 ring-blue-200/80',
    strip: 'from-blue-300/80 to-indigo-300/80',
    Icon: User,
  },
  {
    badge: 'bg-violet-50 text-[#7C3AED] ring-1 ring-violet-200/80',
    strip: 'from-violet-300/80 to-purple-300/80',
    Icon: UserCheck,
  },
  {
    badge: 'bg-emerald-50 text-[#059669] ring-1 ring-emerald-200/80',
    strip: 'from-emerald-300/80 to-teal-300/80',
    Icon: Building2,
  },
  {
    badge: 'bg-amber-50 text-[#D97706] ring-1 ring-amber-200/80',
    strip: 'from-amber-300/80 to-orange-300/80',
    Icon: Package,
  },
  {
    badge: 'bg-pink-50 text-[#DB2777] ring-1 ring-pink-200/80',
    strip: 'from-pink-300/80 to-rose-300/80',
    Icon: ClipboardList,
  },
] as const;

/** Two columns. A field left alone on its row stretches across it. */
const Section = ({
  step,
  title,
  hint,
  action,
  children,
}: {
  step: number;
  title: string;
  hint: string;
  action?: ReactNode;
  children: ReactNode;
}) => {
  const style = STEP_STYLES[(step - 1) % STEP_STYLES.length];
  const Icon = style.Icon;
  const hasBody = Children.toArray(children).length > 0;

  return (
    <section className={`${CARD} relative`}>
      {/* Only the coloured line is clipped, so dropdowns can open past the card. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <span className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${style.strip}`} />
      </span>
      <div className={`flex flex-wrap items-center gap-3 px-6 pt-5 ${hasBody ? '' : 'pb-5'}`}>
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${style.badge}`}>
          <Icon size={15} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A94A6]">
              Step {step}
            </span>
            <h2 className="text-[14px] font-semibold text-[#263650]">{title}</h2>
          </div>
          <p className="text-[11px] text-[#69768C]">{hint}</p>
        </div>
        {action}
      </div>
      {hasBody && (
        <div className="grid gap-x-4 gap-y-5 p-6 sm:grid-cols-2 sm:[&>:last-child:nth-child(odd)]:col-span-2">
          {children}
        </div>
      )}
    </section>
  );
};

const money = (n: number) => `₦${n.toLocaleString('en-NG')}`;
const NEW = 'new';
const FORMS: ProductForm[] = ['CAPSULE', 'TABLET', 'LIQUID', 'POWDER', 'SACHET'];
const emptyLine = { nafdacNumber: '', form: '', unit: '', measurement: 'G', quantity: '', price: '' };

export default function NewOrderScreen() {
  const router = useRouter();
  const create = useCreateSalesOrder();
  const [customerId, setCustomerId] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [productId, setProductId] = useState('');
  const [customer, setCustomer] = useState({ title: 'MR', fullName: '', phone: '', email: '', birthMonth: '', birthDay: '' });
  const [company, setCompany] = useState({ name: '', address: '', email: '', phone: '' });
  const [productName, setProductName] = useState('');
  const [line, setLine] = useState(emptyLine);
  const [amountPaid, setAmountPaid] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [mdCustomer, setMdCustomer] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [salesPersonId, setSalesPersonId] = useState('');
  const salesStaff = useSalesStaff();
  const [deliveryAddress, setDeliveryAddress] = useState('');

  // A new customer has no company yet, and a new company has no products yet.
  const newCustomer = customerId === NEW;
  const newCompany = newCustomer || companyId === NEW;
  const newProduct = newCompany || productId === NEW;

  const customers = useSearchCustomers({ limit: 200 });
  const companies = useSearchCompanies({ limit: 200, customerId: Number(customerId) || undefined });
  const products = useSearchProducts({ limit: 200, companyId: Number(companyId) || undefined });

  const edit = (patch: Partial<typeof emptyLine>) => setLine({ ...line, ...patch });
  const resetLines = () => setLine(emptyLine);

  const saved = products.data?.content.find((p) => String(p.id) === productId);
  const unitPrice = Number(line.price || saved?.price || 0);
  const total = Number(line.quantity || 0) * unitPrice;
  const balance = total - Number(amountPaid || 0);
  const paid = Number(amountPaid || 0);
  // Compared in kobo so decimal rounding cannot block an exact payment.
  const overpaid = Math.round(paid * 100) > Math.round(total * 100);
  const belowMinimum = !mdCustomer && paid > 0 && paid < minimumFirstPayment(total);
  // A receipt needs at least 70% paid (unless it is the MD's customer) and never more than the total.
  const canUpload = !overpaid && (mdCustomer || (total > 0 && paid >= minimumFirstPayment(total)));
  const receipt = canUpload ? receiptUrl : '';

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (uploading || overpaid || belowMinimum) return;
    const missing =
      (!customerId && 'Select a customer') ||
      (!newCustomer && !companyId && 'Select a company') ||
      (!newCompany && !productId && 'Select a product') ||
      (newProduct && !line.form && 'Select a form');
    if (missing) return void toast.error(missing);
    if (newCustomer && halfBirthday(customer.birthMonth, customer.birthDay)) {
      return void toast.error('Choose both the birthday month and day.');
    }
    if (receipt && paid <= 0) return void toast.error('Enter the amount shown on the receipt.');
    create.mutate(
      {
        salesPersonId: salesPersonId ? Number(salesPersonId) : undefined,
        ...(newCustomer
          ? { newCustomer: { ...customer, title: customer.title as CustomerTitle,
              birthMonth: Number(customer.birthMonth) || undefined, birthDay: Number(customer.birthDay) || undefined } }
          : { customerId: Number(customerId) }),
        ...(newCompany ? { newCompany: company } : { companyId: Number(companyId) }),
        product: {
          ...(newProduct
            ? {
                newProduct: {
                  productName,
                  nafdacNumber: line.nafdacNumber || undefined,
                  form: line.form as ProductForm,
                  unit: Number(line.unit),
                  price: Number(line.price),
                  measurement: line.measurement as Measurement,
                },
              }
            : { productId: Number(productId) }),
          quantity: Number(line.quantity),
          pricePerUnit: line.price ? Number(line.price) : undefined,
        },
        amountPaid: Number(amountPaid || 0),
        receiptUrl: receipt || undefined,
        mdCustomer,
        deliveryAddress: deliveryAddress.trim() || undefined,
      },
      {
        onSuccess: (order) => {
          toast.success(`Order #${order.id} created`);
          router.push('/orders');
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      },
    );
  };

  return (
    <main className="min-h-full w-full space-y-4 bg-[#F7F8FB] p-3 lg:p-5">
      <header className={`${CARD} flex flex-wrap items-center justify-between gap-4 px-6 py-4`}>
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#2563EB] ring-1 ring-blue-200/80">
            <ClipboardList size={17} aria-hidden />
          </span>
          <div>
            <Link
              href="/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] transition hover:underline"
            >
              <ArrowLeft size={13} aria-hidden />
              Back to orders
            </Link>
            <h1 className="mt-0.5 text-[22px] font-semibold tracking-tight text-[#263650]">New order</h1>
            <p className="text-[12px] text-[#69768C]">
              Add the customer, the product and what they are paying now.
            </p>
          </div>
        </div>
      </header>

      <form onSubmit={submit} className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <Section
            step={1}
            title="Customer"
            hint="Who is ordering"
            action={
              <HeaderPick
                label="Customer"
                value={customerId}
                options={[
                  { value: '', label: 'Select a customer' },
                  { value: NEW, label: '+ New customer' },
                  ...(customers.data?.content.map((c) => ({ value: String(c.id), label: c.fullName })) ?? []),
                ]}
                onChange={(v) => {
                  setCustomerId(v);
                  setCompanyId('');
                  setProductId('');
                  resetLines();
                }}
              />
            }
          >
            {newCustomer && (
              <>
                <Pick
                  label="Title"
                  value={customer.title}
                  options={opts(['MR', 'MRS', 'MS', 'MISS', 'DR', 'PROF', 'OTHER'])}
                  onChange={(title) => setCustomer({ ...customer, title })}
                />
                <Text
                  label="Full name"
                  required
                  value={customer.fullName}
                  onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                />
                <Text
                  label="Phone"
                  type="tel"
                  required
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                />
                <Text
                  label="Email"
                  type="email"
                  required
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                />
                <Pick
                  label="Birthday month (optional)"
                  value={customer.birthMonth}
                  options={monthOptions}
                  onChange={(birthMonth) => setCustomer({ ...customer, birthMonth, birthDay: fitDay(birthMonth, customer.birthDay) })}
                />
                <Pick
                  label="Birthday day"
                  value={customer.birthDay}
                  options={dayOptions(customer.birthMonth)}
                  onChange={(birthDay) => setCustomer({ ...customer, birthDay })}
                />
              </>
            )}
          </Section>

          <Section
            step={2}
            title="MD's customer"
            hint={mdCustomer ? 'No payment is needed for this order' : 'Did this customer come from the MD?'}
            action={
              <HeaderPick
                label="MD's customer"
                value={mdCustomer ? 'yes' : 'no'}
                onChange={(v) => setMdCustomer(v === 'yes')}
                options={[
                  { value: 'no', label: 'No, payment rules apply' },
                  { value: 'yes', label: 'Yes, from the MD' },
                ]}
              />
            }
          >
            {null}
          </Section>

          <Section
            step={3}
            title="Company"
            hint="Who the order is billed under"
            action={
              !newCustomer && (
                <HeaderPick
                  label="Company"
                  value={companyId}
                  disabled={!customerId}
                  options={[
                    { value: '', label: 'Select a company' },
                    { value: NEW, label: '+ New company' },
                    ...(companies.data?.content.map((c) => ({ value: String(c.id), label: c.name })) ?? []),
                  ]}
                  onChange={(v) => {
                    setCompanyId(v);
                    setProductId('');
                    resetLines();
                  }}
                />
              )
            }
          >
            {newCompany &&
              (['name', 'address', 'email', 'phone'] as const).map((key) => (
                <Text
                  key={key}
                  label={`Company ${key}`}
                  required={key === 'name'}
                  type={key === 'email' ? 'email' : 'text'}
                  value={company[key]}
                  onChange={(e) => setCompany({ ...company, [key]: e.target.value })}
                />
              ))}
          </Section>

          <Section
            step={4}
            title="Product"
            hint="One product per order"
            action={
              !newCompany && (
                <HeaderPick
                  label="Product"
                  value={productId}
                  disabled={!companyId}
                  options={[
                    { value: '', label: 'Select a product' },
                    { value: NEW, label: '+ New product' },
                    ...(products.data?.content.map((p) => ({ value: String(p.id), label: p.productName })) ?? []),
                  ]}
                  onChange={(v) => {
                    setProductId(v);
                    resetLines();
                  }}
                />
              )
            }
          >
            {newProduct && (
              <>
                <Text
                  label="New product name"
                  required
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                />
                <Text
                  label="NAFDAC number (optional)"
                  maxLength={50}
                  value={line.nafdacNumber}
                  onChange={(e) => edit({ nafdacNumber: e.target.value })}
                />
                <Pick
                  label="Form"
                  value={line.form}
                  options={[{ value: '', label: 'Select a form' }, ...opts(FORMS, (v) => v.toLowerCase())]}
                  onChange={(form) => edit({ form })}
                />
                <Text
                  label="Size"
                  type="number"
                  min="0.001"
                  step="any"
                  required
                  value={line.unit}
                  onChange={(e) => edit({ unit: e.target.value })}
                />
                <Pick
                  label="Measurement"
                  value={line.measurement}
                  options={opts(['G', 'KG', 'ML', 'L'], (v) => v.toLowerCase())}
                  onChange={(measurement) => edit({ measurement })}
                />
              </>
            )}
            {(newProduct || productId) && (
              <>
                <Text
                  label="Quantity"
                  type="number"
                  min="0.001"
                  step="any"
                  required
                  value={line.quantity}
                  onChange={(e) => edit({ quantity: e.target.value })}
                />
                <Text
                  label={newProduct ? 'Price per unit (₦)' : 'Price override (₦, optional)'}
                  type="number"
                  min="0"
                  step="any"
                  required={newProduct}
                  value={line.price}
                  onChange={(e) => edit({ price: e.target.value })}
                />
                <Text
                  label="Delivery address for this order (optional)"
                  maxLength={500}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                />
              </>
            )}
          </Section>

          <Section
            step={5}
            title="Sales person"
            hint="Optional: the staff member attached to this order"
            action={
              <HeaderPick
                up
                label="Sales person"
                value={salesPersonId}
                onChange={setSalesPersonId}
                options={[
                  { value: '', label: salesStaff.isError ? 'Could not load sales people' : 'No sales person' },
                  ...(salesStaff.data?.map((s) => ({ value: String(s.id), label: s.fullName })) ?? []),
                ]}
              />
            }
          >
            {null}
          </Section>
        </div>

        <aside className={`${CARD} relative overflow-hidden space-y-5 p-6 xl:sticky xl:top-4`}>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-300 via-indigo-300 to-violet-300"
          />
          <h2 className="text-[14px] font-semibold text-[#263650]">Order summary</h2>
          <ul className="space-y-2 text-[12px] text-[#5B6475]">
            <li className="flex justify-between gap-3 rounded-xl bg-[#FAFBFD] px-3 py-2.5 ring-1 ring-[#EDF0F5]">
              <span className="truncate">
                {(newProduct ? productName : saved?.productName) || 'Product'} × {line.quantity || 0}
              </span>
              <span className="shrink-0 font-semibold tabular-nums text-[#263650]">{money(total)}</span>
            </li>
          </ul>
          <div className="flex justify-between border-t border-[#EDF0F5] pt-4 text-sm font-bold text-[#263650]">
            <span>Total</span>
            <span className="tabular-nums">{money(total)}</span>
          </div>
          <Text
            label="Amount paid now (₦)"
            type="number"
            min="0"
            max={total || undefined}
            step="any"
            value={amountPaid}
            onChange={(e) => setAmountPaid(e.target.value)}
          />
          {overpaid && (
            <p role="alert" className="text-[11px] font-semibold text-[#B42318]">
              Amount paid cannot be more than the total of {money(total)}.
            </p>
          )}
          {mdCustomer && (
            <p className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-[#067647] ring-1 ring-emerald-200/80">
              <CheckCircle2 size={13} aria-hidden />
              MD’s customer: you can leave this empty.
            </p>
          )}
          {total > 0 && !mdCustomer && (
            <p className="text-[11px] text-[#69768C]">
              At least {money(minimumFirstPayment(total))} (70%), or leave empty if nothing is paid yet.
            </p>
          )}
          <div className="flex items-center justify-between rounded-xl border border-blue-200/70 bg-gradient-to-r from-blue-50/70 to-white px-3.5 py-2.5 text-[13px] shadow-[0_6px_14px_-10px_rgba(37,99,235,0.22)]">
            <span className="text-[#475569]">Balance</span>
            <span className="font-bold tabular-nums text-[#1D4ED8]">{money(Math.max(balance, 0))}</span>
          </div>
          <ReceiptUpload
            value={receiptUrl}
            onChange={setReceiptUrl}
            onBusyChange={setUploading}
            lockedReason={canUpload ? undefined
              : overpaid ? 'The amount paid is more than the total.'
              : 'Enter at least 70% of the total to upload a receipt.'}
          />
          <Button
            type="submit"
            disabled={uploading || overpaid || belowMinimum}
            fullWidth
            isLoading={create.isPending}
            loadingText="Creating…"
          >
            Create order
          </Button>
        </aside>
      </form>
    </main>
  );
}