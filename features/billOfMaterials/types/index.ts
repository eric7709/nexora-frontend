// API contracts mirrored from the production-management backend DTOs.


export interface SaveBillOfMaterialsRequest {
  productionOrderId: number;
  notes: string;
  items: Item[];
}

export interface BillOfMaterialsResponse {
  id: number;
  productionOrderId: number;
  notes: string;
  createdAt: string;
  items: BillOfMaterialsItemResponse[];
}

export interface Item { materialName: string; quantity: number; unit: string; estimatedUnitCost?: number; }
export interface BillOfMaterialsItemResponse { id: number; materialName: string; quantity: number; unit: string; estimatedUnitCost: number; }
