import type { SearchCriteria } from "@/features/common/types";
// API contracts mirrored from the production-management backend DTOs.


export interface CategoryRequestDTO {
  name: string;
  description: string;
}

export interface CategoryResponseDTO {
  id: number;
  name: string;
  description: string;
}

export interface CategorySearchCriteria extends SearchCriteria { name?: string; description?: string; }
