import type { CustomerTitle } from "@/features/enums/types";
import type { SearchCriteria } from "@/features/common/types";
// API contracts mirrored from the production-management backend DTOs.


export interface CustomerResponseDTO {
  id: number;
  title: CustomerTitle;
  fullName: string;
  phone: string;
  email: string;
  birthMonth: number | null;
  birthDay: number | null;
}

export interface CustomerRequestDTO {
  title?: CustomerTitle;
  fullName: string;
  phone: string;
  email: string;
  birthMonth?: number;
  birthDay?: number;
}

export interface CustomerSearchCriteria extends SearchCriteria { fullName?: string; phone?: string; email?: string; title?: CustomerTitle; }
