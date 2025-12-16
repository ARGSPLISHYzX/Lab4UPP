class Batch {
  final int id;
  final int productId;
  final String productSku;
  final String productName;
  final DateTime productionDate;
  final DateTime expiryDate;
  final int quantity;
  final bool isExpired;

  Batch({
    required this.id,
    required this.productId,
    required this.productSku,
    required this.productName,
    required this.productionDate,
    required this.expiryDate,
    required this.quantity,
    required this.isExpired,
  });

  factory Batch.fromJson(Map<String, dynamic> json) {
    return Batch(
      id: json['id'] ?? 0,
      productId: json['productId'] ?? 0,
      productSku: json['productSku'] ?? '',
      productName: json['productName'] ?? '',
      productionDate: DateTime.parse(json['productionDate'] ?? DateTime.now().toIso8601String()),
      expiryDate: DateTime.parse(json['expiryDate'] ?? DateTime.now().toIso8601String()),
      quantity: json['quantity'] ?? 0,
      isExpired: json['isExpired'] ?? false,
    );
  }
}