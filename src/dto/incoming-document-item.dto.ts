export interface IncomingDocumentItem {
  id: number;
  productId: number;
  productName: string;
  productSku: string;
  expectedQuantity: number;
  batchInfo?: {
    productionDate: Date;
    expiryDate: Date;
    supplier: string;
  };
}