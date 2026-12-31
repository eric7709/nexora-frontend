import type { BatchStatus } from "@/features/enums/types";
import type { SearchCriteria } from "@/features/common/types";
// API contracts mirrored from the production-management backend DTOs.


export interface BatchResponse {
  id: number;
  batchNumber: string;
  productionOrderId: number;
  productionOrderItemId: number;
  productName: string;
  customerName: string;
  customerId: number;
  batchDate: string;
  quantity: number;
  numberProduced: number;
  total: number;
  productionStartDate: string;
  productionEndDate: string;
  design: string;
  status: BatchStatus;
  createdById: number;
  assignedToId: number;
}

export interface UpdateBatchStatusRequest {
  status: BatchStatus;
}

export interface UpdateBatchProductionRequest {
  numberProduced: number;
}

export interface BatchSearchCriteria extends SearchCriteria { batchNumber?: string; customerName?: string; phone?: string; productName?: string; status?: BatchStatus; productionOrderId?: number; fromDate?: string; toDate?: string; exactTotal?: number; minTotal?: number; maxTotal?: number; exactQuantity?: number; minQuantity?: number; maxQuantity?: number; minNumberProduced?: number; maxNumberProduced?: number; }
