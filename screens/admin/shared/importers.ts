import { categoryApi, companyApi, customerApi } from '@/shared/api/productionApi';
import type { CustomerTitle } from '@/features/enums/types';
import type { CsvRow, Importer } from './CsvUpload';

const TITLES = ['MR', 'MRS', 'MS', 'MISS', 'DR', 'PROF', 'OTHER'];
const value = (row: CsvRow, key: string) => (row[key] ?? '').trim();
const low = (text?: string | null) => (text ?? '').trim().toLowerCase();
const need = (text: string, column: string) => { if (!text) throw new Error(`${column} is empty`); return text; };
const checkEmail = (email: string) => { if (email && !/^\S+@\S+\.\S+$/.test(email)) throw new Error(`“${email}” is not a valid email`); };

async function all<T>(search: (c: { page: number; limit: number }) => Promise<{ content: T[]; last: boolean }>) {
  const rows: T[] = [];
  for (let page = 1; ; page++) {
    const result = await search({ page, limit: 100 });
    rows.push(...result.content);
    if (result.last || !result.content.length) return rows;
  }
}

export const categoryImport: Importer = {
  noun: 'categories', columns: ['name', 'description'], required: 'name', example: ['Sauces', 'Ketchup and pastes'],
  prepare: async () => {
    const seen = new Set((await all((c) => categoryApi.search(c))).map((x) => low(x.name)));
    return async (row) => {
      const name = need(value(row, 'name'), 'name');
      if (seen.has(low(name))) return false;
      await categoryApi.create({ name, description: value(row, 'description') });
      seen.add(low(name));
      return true;
    };
  },
};

/** A customer is a duplicate when the email, or else the name and phone, already exist. */
const customerKey = (name: string, phone?: string | null, email?: string | null) => low(email) || `${low(name)}|${low(phone)}`;

export const customerImport: Importer = {
  noun: 'customers', columns: ['title', 'fullName', 'phone', 'email'], required: 'fullName',
  example: ['Mrs', 'Ada Obi', '08012345678', 'ada@example.com'],
  prepare: async () => {
    const seen = new Set((await all((c) => customerApi.search(c))).map((x) => customerKey(x.fullName, x.phone, x.email)));
    return async (row) => {
      const fullName = need(value(row, 'fullname'), 'fullName');
      const phone = value(row, 'phone'), email = value(row, 'email');
      const title = value(row, 'title').replace('.', '').toUpperCase();
      checkEmail(email);
      if (title && !TITLES.includes(title)) throw new Error(`Unknown title “${value(row, 'title')}”`);
      const key = customerKey(fullName, phone, email);
      if (seen.has(key)) return false;
      await customerApi.create({ title: (title || undefined) as CustomerTitle | undefined, fullName, phone, email });
      seen.add(key);
      return true;
    };
  },
};

export const companyImport: Importer = {
  noun: 'companies', columns: ['name', 'address', 'email', 'phone', 'customerEmail'], required: 'name',
  example: ['Obi Foods', '12 Market Road', 'info@example.com', '08012345678', ''],
  prepare: async () => {
    const seen = new Set((await all((c) => companyApi.search(c))).map((x) => low(x.name)));
    const customers = await all((c) => customerApi.search(c));
    return async (row) => {
      const name = need(value(row, 'name'), 'name');
      const email = value(row, 'email'), owner = low(value(row, 'customeremail'));
      checkEmail(email);
      if (seen.has(low(name))) return false;
      const customer = owner ? customers.find((x) => low(x.email) === owner) : undefined;
      if (owner && !customer) throw new Error(`No customer has the email ${owner}`);
      await companyApi.create({ name, address: value(row, 'address'), email, phone: value(row, 'phone'), customerId: customer?.id });
      seen.add(low(name));
      return true;
    };
  },
};
