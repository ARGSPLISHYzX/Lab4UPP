import 'package:http/http.dart' as http;
import 'dart:convert';
import 'dart:typed_data';
import 'package:http_parser/http_parser.dart';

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

  // Method to get stock report
  Future<List<StockReportItem>> getStockReport({
    int? warehouseId,
    String? category,
    String? startDate,
    String? endDate,
  }) async {
    var uri = Uri.parse('$baseUrl/reports/stock');

    final queryParameters = <String, String>{};
    if (warehouseId != null) queryParameters['warehouseId'] = warehouseId.toString();
    if (category != null) queryParameters['category'] = category;
    if (startDate != null) queryParameters['startDate'] = startDate;
    if (endDate != null) queryParameters['endDate'] = endDate;

    uri = uri.replace(queryParameters: queryParameters);

    final response = await http.get(
      uri,
      headers: {
        'Authorization': 'Bearer $authToken',
        'Content-Type': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((json) => StockReportItem.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load stock report: ${response.statusCode}');
    }
  }

  // Method to get expired report
  Future<List<ExpiredReportItem>> getExpiredReport({
    int? warehouseId,
    String? category,
    String? startDate,
    String? endDate,
  }) async {
    var uri = Uri.parse('$baseUrl/reports/expired');

    final queryParameters = <String, String>{};
    if (warehouseId != null) queryParameters['warehouseId'] = warehouseId.toString();
    if (category != null) queryParameters['category'] = category;
    if (startDate != null) queryParameters['startDate'] = startDate;
    if (endDate != null) queryParameters['endDate'] = endDate;

    uri = uri.replace(queryParameters: queryParameters);

    final response = await http.get(
      uri,
      headers: {
        'Authorization': 'Bearer $authToken',
        'Content-Type': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((json) => ExpiredReportItem.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load expired report: ${response.statusCode}');
    }
  }

  // Method to get movement history
  Future<List<MovementHistoryItem>> getMovementHistory({
    String? startDate,
    String? endDate,
  }) async {
    var uri = Uri.parse('$baseUrl/reports/movements');

    final queryParameters = <String, String>{};
    if (startDate != null) queryParameters['startDate'] = startDate;
    if (endDate != null) queryParameters['endDate'] = endDate;

    uri = uri.replace(queryParameters: queryParameters);

    final response = await http.get(
      uri,
      headers: {
        'Authorization': 'Bearer $authToken',
        'Content-Type': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((json) => MovementHistoryItem.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load movement history: ${response.statusCode}');
    }
  }

  // Method to download stock report as XLSX
  Future<Uint8List> downloadStockReport({
    int? warehouseId,
    String? category,
    String? startDate,
    String? endDate,
  }) async {
    var uri = Uri.parse('$baseUrl/reports/stock/export');

    final queryParameters = <String, String>{};
    if (warehouseId != null) queryParameters['warehouseId'] = warehouseId.toString();
    if (category != null) queryParameters['category'] = category;
    if (startDate != null) queryParameters['startDate'] = startDate;
    if (endDate != null) queryParameters['endDate'] = endDate;

    uri = uri.replace(queryParameters: queryParameters);

    final response = await http.get(
      uri,
      headers: {
        'Authorization': 'Bearer $authToken',
      },
    );

    if (response.statusCode == 200) {
      return response.bodyBytes;
    } else {
      throw Exception('Failed to download stock report: ${response.statusCode}');
    }
  }

  // Method to get dashboard data
  Future<DashboardData> getDashboardData() async {
    final uri = Uri.parse('$baseUrl/reports/dashboard');

    final response = await http.get(
      uri,
      headers: {
        'Authorization': 'Bearer $authToken',
        'Content-Type': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      final Map<String, dynamic> data = json.decode(response.body);
      return DashboardData(
        totalStock: data['totalStock'] ?? 0,
        expiredBatchesCount: data['expiredBatchesCount'] ?? 0,
        recentMovementsCount: data['recentMovementsCount'] ?? 0,
      );
    } else {
      throw Exception('Failed to load dashboard data: ${response.statusCode}');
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

// Model class for stock report items
class StockReportItem {
  final int productId;
  final String sku;
  final String name;
  final String category;
  final int totalQuantity;
  final int warehouseId;

  StockReportItem({
    required this.productId,
    required this.sku,
    required this.name,
    required this.category,
    required this.totalQuantity,
    required this.warehouseId,
  });

  factory StockReportItem.fromJson(Map<String, dynamic> json) {
    return StockReportItem(
      productId: json['productId'] ?? 0,
      sku: json['sku'] ?? '',
      name: json['name'] ?? '',
      category: json['category'] ?? 'N/A',
      totalQuantity: json['totalQuantity'] ?? 0,
      warehouseId: json['warehouseId'] ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'productId': productId,
      'sku': sku,
      'name': name,
      'category': category,
      'totalQuantity': totalQuantity,
      'warehouseId': warehouseId,
    };
  }
}

// Model class for expired report items
class ExpiredReportItem {
  final int batchId;
  final int productId;
  final String sku;
  final String name;
  final DateTime expiryDate;
  final int quantity;

  ExpiredReportItem({
    required this.batchId,
    required this.productId,
    required this.sku,
    required this.name,
    required this.expiryDate,
    required this.quantity,
  });

  factory ExpiredReportItem.fromJson(Map<String, dynamic> json) {
    return ExpiredReportItem(
      batchId: json['batchId'] ?? 0,
      productId: json['productId'] ?? 0,
      sku: json['sku'] ?? '',
      name: json['name'] ?? '',
      expiryDate: DateTime.parse(json['expiryDate'] ?? DateTime.now().toIso8601String()),
      quantity: json['quantity'] ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'batchId': batchId,
      'productId': productId,
      'sku': sku,
      'name': name,
      'expiryDate': expiryDate.toIso8601String(),
      'quantity': quantity,
    };
  }
}

// Model class for movement history items
class MovementHistoryItem {
  final DateTime movedAt;
  final String sku;
  final String productName;
  final String fromLocationCode;
  final String toLocationCode;

  MovementHistoryItem({
    required this.movedAt,
    required this.sku,
    required this.productName,
    required this.fromLocationCode,
    required this.toLocationCode,
  });

  factory MovementHistoryItem.fromJson(Map<String, dynamic> json) {
    return MovementHistoryItem(
      movedAt: DateTime.parse(json['movedAt'] ?? DateTime.now().toIso8601String()),
      sku: json['sku'] ?? '',
      productName: json['productName'] ?? '',
      fromLocationCode: json['fromLocationCode'] ?? '',
      toLocationCode: json['toLocationCode'] ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'movedAt': movedAt.toIso8601String(),
      'sku': sku,
      'productName': productName,
      'fromLocationCode': fromLocationCode,
      'toLocationCode': toLocationCode,
    };
  }
}

// Model class for dashboard data
class DashboardData {
  final int totalStock;
  final int expiredBatchesCount;
  final int recentMovementsCount;

  DashboardData({
    required this.totalStock,
    required this.expiredBatchesCount,
    required this.recentMovementsCount,
  });
}

// Method to get settings
Future<SettingsData> getSettings() async {
  final uri = Uri.parse('$baseUrl/settings');

  final response = await http.get(
    uri,
    headers: {
      'Authorization': 'Bearer $authToken',
      'Content-Type': 'application/json',
    },
  );

  if (response.statusCode == 200) {
    final Map<String, dynamic> data = json.decode(response.body);
    return SettingsData(
      inventoryTolerance: double.tryParse(data['inventory_tolerance'].toString()) ?? 0.05,
      lowStockThreshold: int.tryParse(data['low_stock_threshold'].toString()) ?? 10,
    );
  } else {
    throw Exception('Failed to load settings: ${response.statusCode}');
  }
}

// Method to update settings
Future<SettingsData> updateSettings({
  double? inventoryTolerance,
  int? lowStockThreshold,
}) async {
  final uri = Uri.parse('$baseUrl/settings');

  final body = <String, dynamic>{};
  if (inventoryTolerance != null) body['inventory_tolerance'] = inventoryTolerance.toString();
  if (lowStockThreshold != null) body['low_stock_threshold'] = lowStockThreshold.toString();

  final response = await http.patch(
    uri,
    headers: {
      'Authorization': 'Bearer $authToken',
      'Content-Type': 'application/json',
    },
    body: json.encode(body),
  );

  if (response.statusCode == 200) {
    final Map<String, dynamic> data = json.decode(response.body);
    return SettingsData(
      inventoryTolerance: double.tryParse(data['inventory_tolerance'].toString()) ?? 0.05,
      lowStockThreshold: int.tryParse(data['low_stock_threshold'].toString()) ?? 10,
    );
  } else {
    throw Exception('Failed to update settings: ${response.statusCode}');
  }
}

// Model class for settings data
class SettingsData {
  final double inventoryTolerance;
  final int lowStockThreshold;

  SettingsData({
    required this.inventoryTolerance,
    required this.lowStockThreshold,
  });
}