import axios from '@/shared/utils/axiosInstance';
import { categoryApi, companyApi, customerApi, productApi } from '@/shared/api/productionApi';
import type { CsvRow, Importer } from './CsvUpload';
import { ROLES } from '../staff/roles';

const value = (row: CsvRow, key: string) => (row[key] ?? '').trim();
const low = (text?: string | null) => (text ?? '').trim().toLowerCase();
const number = (text: string, column: string) => {
  const n = Number(text.replace(/[,₦\s]/g, ''));
  if (!text || !Number.isFinite(n)) throw new Error(`${column} must be a number`);
  return n;
};

async function all<T>(search: (c: { page: number; limit: number }) => Promise<{ content: T[]; last: boolean }>) {
  const rows: T[] = [];
  for (let page = 1; ; page++) {
    const result = await search({ page, limit: 100 });
    rows.push(...result.content);
    if (result.last || !result.content.length) return rows;
  }
}

/** Finds exactly one record, so an order is never attached to the wrong one. */
function one<T>(found: T[], what: string) {
  if (found.length !== 1) throw new Error(found.length ? `More than one ${what}` : `No ${what}`);
  return found[0];
}

export const staffImport: Importer = {
  noun: 'staff', columns: ['fullName', 'email', 'role'], required: 'email', example: ['Ada Obi', 'ada@example.com', 'SALES'],
  hint: `All three are required. Role is one of: ${ROLES.join(', ')}.`,
  prepare: async () => {
    const seen = new Set((await axios.get<{ email: string }[]>('/api/staff')).data.map((s) => low(s.email)));
    return async (row) => {
      const fullName = value(row, 'fullname'), email = low(value(row, 'email'));
      const role = value(row, 'role').toUpperCase().replace(/ /g, '_');
      if (!fullName || !email) throw new Error('fullName and email are needed');
      if (!(ROLES as string[]).includes(role)) throw new Error(`Role must be one of ${ROLES.join(', ')}`);
      if (seen.has(email)) return false;
      await axios.post('/api/auth/staff', { fullName, email, role });
      seen.add(email);
      return true;
    };
  },
};

export const pastOrderImport: Importer = {
  noun: 'past orders', columns: ['orderDate', 'customer', 'product', 'quantity', 'pricePerUnit', 'amountPaid', 'delivered'],
  required: 'orderDate', example: ['2026-03-15', 'ada@example.com', 'Tomato Ketchup', '300', '4500', '1350000', 'yes'],
  prepare: async () => {
    const customers = await all((c) => customerApi.search(c));
    const products = await all((c) => productApi.search(c));
    return async (row) => {
      const orderDate = value(row, 'orderdate'), who = low(value(row, 'customer'));
      const delivered = low(value(row, 'delivered'));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(orderDate)) throw new Error('orderDate must look like 2026-03-15');
      if (delivered !== 'yes' && delivered !== 'no') throw new Error('delivered must be yes or no');
      const customer = one(customers.filter((c) => low(c.email) === who || low(c.fullName) === who), `customer “${who}”`);
      const product = one(products.filter((p) => low(p.productName) === low(value(row, 'product'))), `product “${value(row, 'product')}”`);
      const price = value(row, 'priceperunit');
      const { data } = await axios.post<{ added: boolean }>('/api/imports/orders', {
        customerId: customer.id, productId: product.id, orderDate, delivered: delivered === 'yes',
        quantity: number(value(row, 'quantity'), 'quantity'),
        pricePerUnit: price ? number(price, 'pricePerUnit') : undefined,
        amountPaid: number(value(row, 'amountpaid'), 'amountPaid'),
      });
      return data.added;
    };
  },
};

export const materialImport: Importer = {
  noun: 'material prices', columns: ['name', 'unit', 'unitCost'], required: 'name', example: ['Glue', 'bag', '500'],
  prepare: async () => async (row) => {
    const name = value(row, 'name'), unit = value(row, 'unit');
    if (!name || !unit) throw new Error('name and unit are needed');
    await axios.post('/api/material-prices', { name, unit, unitCost: number(value(row, 'unitcost'), 'unitCost') });
    return true;
  },
};

const MEASUREMENTS = ['G', 'KG', 'ML', 'L'] as const;
const FORMS = ['CAPSULE', 'TABLET', 'LIQUID', 'POWDER', 'SACHET'] as const;
function choice<T extends string>(options: readonly T[], text: string, column: string) {
  const found = options.find((o) => o === text.toUpperCase());
  if (!found) throw new Error(`${column} must be one of ${options.join(', ')}`);
  return found;
}

export const productImport: Importer = {
  noun: 'products', columns: ['productName', 'company', 'category', 'unit', 'measurement', 'price', 'form', 'nafdacNumber'],
  required: 'productName', example: ['Tomato Ketchup', 'Obi Foods', 'Sauces', '500', 'G', '4500', '', ''],
  prepare: async () => {
    const companies = await all((c) => companyApi.search(c));
    const categories = await all((c) => categoryApi.search(c));
    const key = (name: string, company: number, unit: number, measurement: string) => `${low(name)}|${company}|${unit}|${measurement}`;
    const seen = new Set((await all((c) => productApi.search(c))).map((p) => key(p.productName, p.companyId, Number(p.unit), p.measurement)));
    return async (row) => {
      const productName = value(row, 'productname'), owner = value(row, 'company'), group = value(row, 'category');
      if (!productName) throw new Error('productName is empty');
      const company = one(companies.filter((c) => low(c.name) === low(owner)), `company “${owner}”`);
      const category = group ? one(categories.filter((c) => low(c.name) === low(group)), `category “${group}”`) : undefined;
      const unit = number(value(row, 'unit'), 'unit');
      const measurement = choice(MEASUREMENTS, value(row, 'measurement'), 'measurement');
      const form = value(row, 'form');
      if (seen.has(key(productName, company.id, unit, measurement))) return false;
      await productApi.create({
        productName, companyId: company.id, categoryId: category?.id, unit, measurement,
        price: number(value(row, 'price'), 'price'), form: form ? choice(FORMS, form, 'form') : undefined,
        nafdacNumber: value(row, 'nafdacnumber') || undefined,
      });
      seen.add(key(productName, company.id, unit, measurement));
      return true;
    };
  },
};
