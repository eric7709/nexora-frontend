import type { Measurement, ProductForm } from "@/features/enums/types";
import type { SearchCriteria } from "@/features/common/types";
// API contracts mirrored from the production-management backend DTOs.


export interface ProductRequestDTO {
  productName: string;
  companyId: number;
  categoryId?: number;
  nafdacNumber?: string | null;
  unit: number;
  price: number;
  measurement: Measurement;
  form?: ProductForm | null;
}

export interface ProductResponseDTO {
  id: number;
  productName: string;
  companyId: number;
  companyName: string;
  customerName?: string | null;
  customerId?: number | null;
  categoryId: number;
  categoryName: string;
  nafdacNumber?: string | null;
  unit: number;
  price: number;
  measurement: Measurement;
  form?: ProductForm | null;
}

export interface ProductSearchCriteria extends SearchCriteria { productName?: string; companyId?: number; categoryId?: number; }
