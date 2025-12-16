import 'package:shared_preferences/shared_preferences.dart';
import 'dart:convert';
import 'package:jose/jose.dart';

class AuthHelper {
  static const String _jwtKey = 'jwt_token';

  static Future<bool> saveToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    return await prefs.setString(_jwtKey, token);
  }

  static Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_jwtKey);
  }

  static Future<bool> removeToken() async {
    final prefs = await SharedPreferences.getInstance();
    return await prefs.remove(_jwtKey);
  }

  static bool isTokenValid(String? token) {
    if (token == null || token.isEmpty) {
      return false;
    }

    try {
      // Decode the JWT to check its validity
      final jwt = JsonWebToken.decode(token);
      final expiry = jwt.claims.expirationTime;
      
      if (expiry == null) {
        return false;
      }

      // Check if token is expired
      return expiry.isAfter(DateTime.now());
    } catch (e) {
      // If there's any error decoding the token, it's invalid
      return false;
    }
  }

  static Future<bool> isLoggedIn() async {
    final token = await getToken();
    return isTokenValid(token);
  }
}