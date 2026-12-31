import axios from "@/shared/utils/axiosInstance";
import type {
  PageResponse,
  SearchCriteria,
  SpringPage,
} from "@/features/common/types";
import type {
  LoginRequest,
  AuthResponse,
  StaffProfileResponse,
} from "@/features/auth/types";
import type {
  CustomerRequestDTO,
  CustomerResponseDTO,
  CustomerSearchCriteria,
} from "@/features/customer/types";
import type {
  CompanyRequestDTO,
  CompanyResponseDTO,
  CompanySearchCriteria,
} from "@/features/company/types";
import type {
  CategoryRequestDTO,
  CategoryResponseDTO,
  CategorySearchCriteria,
} from "@/features/category/types";
import type {
  ProductRequestDTO,
  ProductResponseDTO,
  ProductSearchCriteria,
} from "@/features/product/types";
import type {
  ProductionOrderResponseDTO,
  ProductionOrderSearchCriteria,
  UpdatePaymentStatusRequest,
  UpdateOrderStatusRequest,
} from "@/features/productionOrder/types";
import type { SalesOrderRequest } from "@/features/salesOrder/types";
import type {
  BatchResponse,
  BatchSearchCriteria,
  UpdateBatchProductionRequest,
  UpdateBatchStatusRequest,
} from "@/features/batch/types";
import type {
  SaveBillOfMaterialsRequest,
  BillOfMaterialsResponse,
} from "@/features/billOfMaterials/types";
import type {
  CreatePurchaseRequest,
  UpdatePurchaseRequest,
  PurchaseResponse,
} from "@/features/purchase/types";
import type {
  CreateWorkOrderRequest,
  WorkOrderResponse,
  WorkOrderSearchCriteria,
} from "@/features/workOrder/types";
import type {
  CreateDeliveryRequest,
  DeliveryResponse,
  DeliverySearchCriteria,
  UpdateDeliveryStatusRequest,
} from "@/features/delivery/types";
import type { NotificationResponse } from "@/features/notification/types";

const search = <T, C extends SearchCriteria>(url: string, params?: C) =>
  axios.get<PageResponse<T>>(url, { params }).then((response) => response.data);

export const authApi = {
  login: (body: LoginRequest) =>
    axios
      .post<AuthResponse>("/api/auth/login", body)
      .then((response) => response.data),

  me: () =>
    axios
      .get<StaffProfileResponse>("/api/auth/me")
      .then((response) => response.data),
};

export const customerApi = {
  search: (criteria?: CustomerSearchCriteria) =>
    search<CustomerResponseDTO, CustomerSearchCriteria>(
      "/api/customers",
      criteria,
    ),

  get: (id: number) =>
    axios
      .get<CustomerResponseDTO>(`/api/customers/${id}`)
      .then((response) => response.data),

  create: (body: CustomerRequestDTO) =>
    axios
      .post<CustomerResponseDTO>("/api/customers", body)
      .then((response) => response.data),

  update: (id: number, body: CustomerRequestDTO) =>
    axios
      .put<CustomerResponseDTO>(`/api/customers/${id}`, body)
      .then((response) => response.data),

  remove: (id: number) =>
    axios.delete<void>(`/api/customers/${id}`).then((response) => response.data),
};

export const companyApi = {
  search: (criteria?: CompanySearchCriteria) =>
    search<CompanyResponseDTO, CompanySearchCriteria>(
      "/api/companies",
      criteria,
    ),

  get: (id: number) =>
    axios
      .get<CompanyResponseDTO>(`/api/companies/${id}`)
      .then((response) => response.data),

  create: (body: CompanyRequestDTO) =>
    axios
      .post<CompanyResponseDTO>("/api/companies", body)
      .then((response) => response.data),

  update: (id: number, body: CompanyRequestDTO) =>
    axios
      .put<CompanyResponseDTO>(`/api/companies/${id}`, body)
      .then((response) => response.data),

  remove: (id: number) => axios.delete<void>(`/api/companies/${id}`).then(() => undefined),
};

export const categoryApi = {
  search: (criteria?: CategorySearchCriteria) =>
    search<CategoryResponseDTO, CategorySearchCriteria>(
      "/api/categories",
      criteria,
    ),

  get: (id: number) =>
    axios
      .get<CategoryResponseDTO>(`/api/categories/${id}`)
      .then((response) => response.data),

  create: (body: CategoryRequestDTO) =>
    axios
      .post<CategoryResponseDTO>("/api/categories", body)
      .then((response) => response.data),

  update: (id: number, body: CategoryRequestDTO) =>
    axios
      .put<CategoryResponseDTO>(`/api/categories/${id}`, body)
      .then((response) => response.data),

  remove: (id: number) => axios.delete<void>(`/api/categories/${id}`).then(() => undefined),
};

export const productApi = {
  search: (criteria?: ProductSearchCriteria) =>
    search<ProductResponseDTO, ProductSearchCriteria>(
      "/api/products",
      criteria,
    ),

  get: (id: number) =>
    axios
      .get<ProductResponseDTO>(`/api/products/${id}`)
      .then((response) => response.data),

  create: (body: ProductRequestDTO) =>
    axios
      .post<ProductResponseDTO>("/api/products", body)
      .then((response) => response.data),

  update: (id: number, body: ProductRequestDTO) =>
    axios
      .put<ProductResponseDTO>(`/api/products/${id}`, body)
      .then((response) => response.data),

  remove: (id: number) => axios.delete<void>(`/api/products/${id}`).then(() => undefined),
};

export const salesOrderApi = {
  create: (body: SalesOrderRequest) =>
    axios
      .post<ProductionOrderResponseDTO>("/api/sales-orders", body)
      .then((response) => response.data),
};

export const productionOrderApi = {
  search: (criteria?: ProductionOrderSearchCriteria) =>
    search<ProductionOrderResponseDTO, ProductionOrderSearchCriteria>(
      "/api/production-orders",
      criteria,
    ),

  get: (id: number) =>
    axios
      .get<ProductionOrderResponseDTO>(`/api/production-orders/${id}`)
      .then((response) => response.data),

  updatePayment: (id: number, body: UpdatePaymentStatusRequest) =>
    axios
      .patch<ProductionOrderResponseDTO>(
        `/api/production-orders/${id}/payment-status`,
        body,
      )
      .then((response) => response.data),

  rejectFunds: (id: number, reason: string) =>
    axios
      .patch<ProductionOrderResponseDTO>(`/api/production-orders/${id}/reject-funds`, { reason })
      .then((response) => response.data),

  approveLowDeposit: (id: number) =>
    axios
      .patch<ProductionOrderResponseDTO>(`/api/production-orders/${id}/approve-low-deposit`)
      .then((response) => response.data),

  reject: (id: number, reason: string) =>
    axios
      .patch<ProductionOrderResponseDTO>(`/api/production-orders/${id}/reject`, { reason })
      .then((response) => response.data),

  updateOrderStatus: (id: number, body: UpdateOrderStatusRequest) =>
    axios
      .patch<ProductionOrderResponseDTO>(
        `/api/production-orders/${id}/order-status`,
        body,
      )
      .then((response) => response.data),
};

export const batchApi = {
  search: (criteria?: BatchSearchCriteria) =>
    search<BatchResponse, BatchSearchCriteria>("/api/batches", criteria),

  get: (id: number) =>
    axios
      .get<BatchResponse>(`/api/batches/${id}`)
      .then((response) => response.data),

  updateProduction: (id: number, body: UpdateBatchProductionRequest) =>
    axios
      .patch<BatchResponse>(`/api/batches/${id}/production`, body)
      .then((response) => response.data),

  updateStatus: (id: number, body: UpdateBatchStatusRequest) =>
    axios
      .patch<BatchResponse>(`/api/batches/${id}/status`, body)
      .then((response) => response.data),
};

export const bomApi = {
  getByOrder: (id: number) =>
    axios
      .get<BillOfMaterialsResponse>(
        `/api/bills-of-materials/production-order/${id}`,
      )
      .then((response) => response.data),

  save: (body: SaveBillOfMaterialsRequest) =>
    axios
      .post<BillOfMaterialsResponse>("/api/bills-of-materials", body)
      .then((response) => response.data),

  update: (id: number, body: SaveBillOfMaterialsRequest) =>
    axios
      .put<BillOfMaterialsResponse>(`/api/bills-of-materials/${id}`, body)
      .then((response) => response.data),
};

export const purchaseApi = {
  create: (body: CreatePurchaseRequest) =>
    axios
      .post<PurchaseResponse>("/api/purchases", body)
      .then((response) => response.data),

  byOrder: (orderId: number) =>
    axios
      .get<PurchaseResponse[]>(`/api/purchases/production-order/${orderId}`)
      .then((response) => response.data),

  update: (id: number, body: UpdatePurchaseRequest) =>
    axios
      .patch<PurchaseResponse>(`/api/purchases/${id}`, body)
      .then((response) => response.data),
};

export const workOrderApi = {
  search: (criteria?: WorkOrderSearchCriteria) =>
    search<WorkOrderResponse, WorkOrderSearchCriteria>(
      "/api/work-orders",
      criteria,
    ),

  get: (id: number) =>
    axios
      .get<WorkOrderResponse>(`/api/work-orders/${id}`)
      .then((response) => response.data),

  create: (body: CreateWorkOrderRequest) =>
    axios
      .post<WorkOrderResponse>("/api/work-orders", body)
      .then((response) => response.data),

  createBatches: (id: number) =>
    axios
      .post<WorkOrderResponse>(`/api/work-orders/${id}/batches`)
      .then((response) => response.data),
};

export const deliveryApi = {
  search: (criteria?: DeliverySearchCriteria) =>
    search<DeliveryResponse, DeliverySearchCriteria>(
      "/api/deliveries",
      criteria,
    ),

  create: (body: CreateDeliveryRequest) =>
    axios
      .post<DeliveryResponse>("/api/deliveries", body)
      .then((response) => response.data),

  updateStatus: (id: number, body: UpdateDeliveryStatusRequest) =>
    axios
      .patch<DeliveryResponse>(`/api/deliveries/${id}/status`, body)
      .then((response) => response.data),
};

export const notificationApi = {
  list: (params?: { page?: number; limit?: number }) =>
    axios
      .get<SpringPage<NotificationResponse>>("/api/notifications", { params })
      .then((response) => response.data),

  unreadCount: () =>
    axios
      .get<number>("/api/notifications/unread-count")
      .then((response) => response.data),

  markRead: (id: number) =>
    axios
      .patch<NotificationResponse>(`/api/notifications/${id}/read`)
      .then((response) => response.data),

  markAllRead: () =>
    axios
      .patch<void>("/api/notifications/read-all")
      .then((response) => response.data),
};
