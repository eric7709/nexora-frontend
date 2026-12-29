import type { SearchCriteria } from "@/features/common/types";
// API contracts mirrored from the production-management backend DTOs.


export interface CompanyResponseDTO {
  id: number;
  name: string;
  address: string;
  email: string;
  phone: string;
  customerId: number;
  customerName: string;
}

export interface CompanyRequestDTO {
  name: string;
  address: string;
  email: string;
  phone: string;
  customerId?: number;
}

export interface CompanySearchCriteria extends SearchCriteria { name?: string; address?: string; email?: string; phone?: string; customerId?: number; }
