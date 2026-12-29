export type Measurement = "G" | "KG" | "ML" | "L";
export type PurchaseStatus = "REQUESTED" | "ORDERED" | "PURCHASED" | "CANCELLED";
export type OrderStatus =
  | "REJECTED"
  | "ORDER_RECEIVED"
  | "PAYMENT_ACCEPTED"
  | "WORK_ORDER_ISSUED"
  | "BATCHES_CREATED"
  | "BOM_PREPARED"
  | "BOM_SENT_TO_ACCOUNTANT"
  | "PAYMENT_DISBURSED"
  | "MATERIALS_PURCHASED"
  | "PRODUCTION_STARTED"
  | "PRODUCTION_COMPLETED"
  | "PRODUCTS_DISPATCHED"
  | "PRODUCTS_PARTIALLY_DELIVERED"
  | "PRODUCTS_DELIVERED";
export type PaymentStatus = "PENDING" | "PART_PAYMENT" | "PAID";
export type OrderDeliveryStatus = "NOT_DELIVERED" | "PARTIALLY_DELIVERED" | "DELIVERED";
export type StaffRole = "MD" | "OPERATIONS" | "SALES" | "PRODUCTION_MANAGER" | "FACTORY" | "ACCOUNTANT" | "PROCUREMENT" | "DELIVERY";
export type BatchStatus = "CREATED" | "IN_PRODUCTION" | "COMPLETED" | "CANCELLED";
export type CustomerTitle = "MR" | "MRS" | "MS" | "MISS" | "DR" | "PROF" | "OTHER";
export type DeliveryStatus = "SCHEDULED" | "DISPATCHED" | "DELIVERED" | "FAILED" | "CANCELLED";

export type ProductForm = "CAPSULE" | "TABLET" | "LIQUID" | "POWDER" | "SACHET";
