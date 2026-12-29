import type { DeliveryStatus } from "@/features/enums/types";
import type { SearchCriteria } from "@/features/common/types";
// API contracts mirrored from the production-management backend DTOs.


export interface DeliveryResponse {
  id: number;
  productionOrderId: number;
  address: string;
  scheduledDate: string;
  fee: number;
  status: DeliveryStatus;
  deliveredAt: string;
  lines: DeliveryLineResponse[];
}

export interface CreateDeliveryRequest {
  productionOrderId: number;
  address: string;
  scheduledDate: string;
  fee: number;
  lines: DeliveryLineRequest[];
}

export interface UpdateDeliveryStatusRequest {
  status: DeliveryStatus;
}

export interface DeliverySearchCriteria extends SearchCriteria { productionOrderId?: number; status?: DeliveryStatus; fromDate?: string; toDate?: string; minFee?: number; maxFee?: number; }

export interface DeliveryLineRequest { orderItemId: number; quantity: number; }
export interface DeliveryLineResponse { orderItemId: number; productName: string; quantity: number; }
