import type { StaffRole } from '@/features/enums/types';

export const ROLES: StaffRole[] = ['MD', 'OPERATIONS', 'SALES', 'PRODUCTION_MANAGER', 'FACTORY', 'ACCOUNTANT', 'PROCUREMENT', 'DELIVERY'];

export const roleLabel = (role: StaffRole) =>
  role === 'MD' ? 'MD' : (role[0] + role.slice(1).toLowerCase()).replace(/_/g, ' ');
