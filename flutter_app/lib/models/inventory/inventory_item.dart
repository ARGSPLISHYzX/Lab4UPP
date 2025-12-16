class InventoryItem {
  final int id;
  final int productId;
  final String productName;
  final String productSku;
  final int batchId;
  final String batchNumber;
  final DateTime expiryDate;
  final int systemQuantity; // Quantity according to system
  int actualQuantity; // Quantity as counted by user

  InventoryItem({
    required this.id,
    required this.productId,
    required this.productName,
    required this.productSku,
    required this.batchId,
    required this.batchNumber,
    required this.expiryDate,
    required this.systemQuantity,
    required this.actualQuantity,
  });

  factory InventoryItem.fromJson(Map<String, dynamic> json) {
    return InventoryItem(
      id: json['id'] ?? 0,
      productId: json['productId'] ?? 0,
      productName: json['productName'] ?? '',
      productSku: json['productSku'] ?? '',
      batchId: json['batchId'] ?? 0,
      batchNumber: json['batchNumber'] ?? '',
      expiryDate: DateTime.parse(json['expiryDate'] ?? DateTime.now().toIso8601String()),
      systemQuantity: json['systemQuantity'] ?? 0,
      actualQuantity: json['actualQuantity'] ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'productId': productId,
      'productName': productName,
      'productSku': productSku,
      'batchId': batchId,
      'batchNumber': batchNumber,
      'expiryDate': expiryDate.toIso8601String(),
      'systemQuantity': systemQuantity,
      'actualQuantity': actualQuantity,
    };
  }
}