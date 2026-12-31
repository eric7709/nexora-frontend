import type { OrderDeliveryStatus } from "@/features/enums/types";
import type { PaymentStatus } from "@/features/enums/types";
import type { OrderStatus } from "@/features/enums/types";
import type { SearchCriteria } from "@/features/common/types";
// API contracts mirrored from the production-management backend DTOs.


export interface UpdateOrderStatusRequest {
  orderStatus: OrderStatus;
  fundReceiptUrl?: string;
}

export interface ProductionOrderRequestDTO {
  items: ProductionOrderItemRequest[];
  amountPaid: number;
  deliveryAddress: string;
  customerId: number;
}

export interface ProductionOrderItemRequest {
  productId: number;
  quantity: number;
  pricePerUnit: number;
}

export interface ProductionOrderResponseDTO {
  id: number;
  paymentStatus: PaymentStatus;
  amountPaid: number;
  total: number;
  deliveryFee: number;
  balance: number;
  deliveryStatus: OrderDeliveryStatus;
  deliveryAddress: string;
  customerId: number;
  customerName: string;
  items: ProductionOrderItemResponse[];
  receiptUrl: string | null;
  fundReceiptUrl: string | null;
  orderStatus: OrderStatus;
  productionStartDate: string | null;
  productionEndDate: string | null;
  rejectionReason: string | null;
  fundRejectionReason: string | null;
  lowDepositApproved: boolean;
  mdCustomer: boolean;
  salesPersonName: string | null;
}

export interface UpdatePaymentStatusRequest {
  paymentStatus: PaymentStatus;
  amount?: number;
  receiptUrl?: string;
}

export interface ProductionOrderItemResponse {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  pricePerUnit: number;
  lineTotal: number;
}

export interface ProductionOrderSearchCriteria extends SearchCriteria { paymentStatus?: PaymentStatus; orderStatus?: OrderStatus; deliveryStatus?: OrderDeliveryStatus; productId?: number; customerId?: number; excludeRejected?: boolean; awaitingWorkOrderFirst?: boolean; paidFrom?: string; paidTo?: string; exactTotal?: number; minTotal?: number; maxTotal?: number; exactPricePerUnit?: number; minPricePerUnit?: number; maxPricePerUnit?: number; }
