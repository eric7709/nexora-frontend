import type { PurchaseStatus } from "@/features/enums/types";
// API contracts mirrored from the production-management backend DTOs.


export interface PurchaseResponse {
  id: number;
  productionOrderId: number;
  materialName: string;
  quantity: number;
  unit: string;
  estimatedCost: number;
  actualCost: number;
  supplierName: string;
  purchaseDate: string;
  status: PurchaseStatus;
}

export interface CreatePurchaseRequest {
  productionOrderId: number;
  materialName: string;
  quantity: number;
  unit: string;
  estimatedCost: number;
}

export interface UpdatePurchaseRequest {
  status: PurchaseStatus;
  supplierName?: string;
  actualCost?: number;
  purchaseDate?: string;
}
