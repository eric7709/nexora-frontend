import type { SearchCriteria } from "@/features/common/types";
// API contracts mirrored from the production-management backend DTOs.


export interface CreateWorkOrderRequest {
  productionOrderId: number;
  startDate: string;
  endDate: string;
}

export interface WorkOrderResponse {
  id: number;
  productionOrderId: number;
  startDate: string;
  endDate: string;
  batches: WorkOrderBatch[];
}

export interface WorkOrderSearchCriteria extends SearchCriteria { productionOrderId?: number; fromDate?: string; toDate?: string; }

export interface WorkOrderBatch { id: number; batchNumber: string; productName: string; quantity: number; }
