class IncomingDocumentItem {
  final int id;
  final int productId;
  final String productName;
  final String productSku;
  final int expectedQuantity;
  final int actualQuantity;
  final int difference;
  final double variancePercentage;
  final bool isMatch;
  final String status; // 'exact_match' | 'over_received' | 'under_received' | 'zero_expected'

  IncomingDocumentItem({
    required this.id,
    required this.productId,
    required this.productName,
    required this.productSku,
    required this.expectedQuantity,
    required this.actualQuantity,
    required this.difference,
    required this.variancePercentage,
    required this.isMatch,
    required this.status,
  });

  factory IncomingDocumentItem.fromJson(Map<String, dynamic> json) {
    return IncomingDocumentItem(
      id: json['id'] ?? 0,
      productId: json['productId'] ?? 0,
      productName: json['productName'] ?? '',
      productSku: json['productSku'] ?? '',
      expectedQuantity: json['expectedQuantity'] ?? 0,
      actualQuantity: json['actualQuantity'] ?? 0,
      difference: json['difference'] ?? 0,
      variancePercentage: (json['variancePercentage'] as num?)?.toDouble() ?? 0.0,
      isMatch: json['isMatch'] ?? false,
      status: json['status'] ?? 'unknown',
    );
  }
}