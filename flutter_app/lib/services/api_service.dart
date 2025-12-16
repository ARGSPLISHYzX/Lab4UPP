import 'package:http/http.dart' as http;
import 'dart:convert';

class ApiService {
  static const String baseUrl = 'http://localhost:3000/api'; // Change to your API base URL
  String? authToken;

  Future<void> setAuthToken(String token) async {
    authToken = token;
  }

  // Method to get inventory items for a specific inventory check and location
  Future<List<InventoryItem>> getInventoryItems(int inventoryCheckId, String locationCode) async {
    final uri = Uri.parse('$baseUrl/inventory-checks/$inventoryCheckId/items?locationCode=$locationCode');
    
    final response = await http.get(
      uri,
      headers: {
        'Authorization': 'Bearer $authToken',
        'Content-Type': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((json) => InventoryItem.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load inventory items: ${response.statusCode}');
    }
  }
}

// Model class for inventory items
class InventoryItem {
  final int id;
  final int productId;
  final String productName;
  final String productSku;
  final int batchId;
  final String batchNumber;
  final DateTime expiryDate;
  final int systemQuantity; // Quantity according to system
  int actualQuantity; // Quantity as counted by user (will be updated as needed)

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
      actualQuantity: json['actualQuantity'] ?? 0, // Starting with 0, user will update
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