export interface IncomingDocumentItem {
  id: number;
  productId: number;
  productName: string;
  productSku: string;
  expectedQuantity: number;
  actualQuantity?: number; // For receiving screen
  batchInfo?: {
    productionDate: Date;
    expiryDate: Date;
    supplier: string;
  };
}