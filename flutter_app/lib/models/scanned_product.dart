class ScannedProduct {
  final int id;
  final String sku;
  final String name;
  final String category;
  
  ScannedProduct({
    required this.id,
    required this.sku,
    required this.name,
    required this.category,
  });

  factory ScannedProduct.fromJson(Map<String, dynamic> json) {
    return ScannedProduct(
      id: json['id'] ?? 0,
      sku: json['sku'] ?? '',
      name: json['name'] ?? '',
      category: json['category'] ?? '',
    );
  }
}