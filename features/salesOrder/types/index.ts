import type { CustomerRequestDTO } from "@/features/customer/types";
import type { ProductRequestDTO } from "@/features/product/types";
// API contracts mirrored from the production-management backend DTOs.


export interface NewCompany {
  name: string;
  address: string;
  email: string;
  phone: string;
}

export interface SalesOrderRequest {
  customerId?: number;
  newCustomer?: CustomerRequestDTO;
  companyId?: number;
  newCompany?: NewCompany;
  product: ProductLine;
  amountPaid: number;
  salesPersonId?: number;
  receiptUrl?: string;
  mdCustomer?: boolean;
  deliveryAddress?: string;
}

export interface ProductLine {
  productId?: number;
  newProduct?: Omit<ProductRequestDTO, "companyId">;
  quantity: number;
  pricePerUnit?: number;
}
