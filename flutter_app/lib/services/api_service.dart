import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/scanned_product.dart';

class ApiService {
  static const String baseUrl = 'http://localhost:3000/api'; // Adjust to your API URL
  
  Future<ScannedProduct?> getProductBySku(String sku) async {
    try {
      final url = Uri.parse('$baseUrl/products?sku=$sku');
      final response = await http.get(
        url,
        headers: {'Content-Type': 'application/json'},
      );
      
      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        if (data.isNotEmpty) {
          return ScannedProduct.fromJson(data[0]);
        }
      }
      return null;
    } catch (e) {
      print('Error getting product by SKU: $e');
      return null;
    }
  }
  
  Future<Map<String, dynamic>?> getLocationByCode(String code) async {
    try {
      final url = Uri.parse('$baseUrl/locations?code=$code');
      final response = await http.get(
        url,
        headers: {'Content-Type': 'application/json'},
      );
      
      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        if (data.isNotEmpty) {
          return data[0]; // Return the first matching location
        }
      }
      return null;
    } catch (e) {
      print('Error getting location by code: $e');
      return null;
    }
  }
}