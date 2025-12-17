import 'package:flutter/material.dart';
import 'services/api_service.dart';
import 'helpers/auth_helper.dart';

class SettingsPage extends StatefulWidget {
  const SettingsPage({super.key});

  @override
  State<SettingsPage> createState() => _SettingsPageState();
}

class _SettingsPageState extends State<SettingsPage> {
  final ApiService _apiService = ApiService();
  bool _isLoading = true;
  double _inventoryTolerance = 0.05;
  int _lowStockThreshold = 10;
  final _formKey = GlobalKey<FormState>();

  @override
  void initState() {
    super.initState();
    _loadSettings();
  }

  Future<void> _loadSettings() async {
    try {
      // Get the API token
      final token = await AuthHelper.getToken();
      if (token != null) {
        await _apiService.setAuthToken(token);
      }
      
      final settings = await _apiService.getSettings();
      setState(() {
        _inventoryTolerance = settings.inventoryTolerance;
        _lowStockThreshold = settings.lowStockThreshold;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error loading settings: $e')),
      );
    }
  }

  Future<void> _saveSettings() async {
    if (!_formKey.currentState!.validate()) {
      return;
    }

    try {
      setState(() {
        _isLoading = true;
      });

      await _apiService.updateSettings(
        inventoryTolerance: _inventoryTolerance,
        lowStockThreshold: _lowStockThreshold,
      );

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Настройки успешно сохранены!')),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error saving settings: $e')),
      );
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Настройки'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Padding(
              padding: const EdgeInsets.all(16.0),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Настройки системы',
                      style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 24),
                    TextFormField(
                      initialValue: _inventoryTolerance.toString(),
                      decoration: const InputDecoration(
                        labelText: 'Допуск по инвентаризации (0.00-1.00)',
                        hintText: 'Например: 0.05 (5%)',
                        border: OutlineInputBorder(),
                      ),
                      keyboardType: TextInputType.number,
                      validator: (value) {
                        if (value == null || value.isEmpty) {
                          return 'Пожалуйста, введите значение';
                        }
                        final numValue = double.tryParse(value);
                        if (numValue == null) {
                          return 'Введите корректное число';
                        }
                        if (numValue < 0 || numValue > 1) {
                          return 'Значение должно быть от 0 до 1';
                        }
                        return null;
                      },
                      onChanged: (value) {
                        final parsed = double.tryParse(value);
                        if (parsed != null) {
                          setState(() {
                            _inventoryTolerance = parsed;
                          });
                        }
                      },
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      initialValue: _lowStockThreshold.toString(),
                      decoration: const InputDecoration(
                        labelText: 'Порог низкого остатка (единиц)',
                        hintText: 'Например: 10',
                        border: OutlineInputBorder(),
                      ),
                      keyboardType: TextInputType.number,
                      validator: (value) {
                        if (value == null || value.isEmpty) {
                          return 'Пожалуйста, введите значение';
                        }
                        final numValue = int.tryParse(value);
                        if (numValue == null) {
                          return 'Введите корректное целое число';
                        }
                        if (numValue < 0) {
                          return 'Значение не может быть отрицательным';
                        }
                        return null;
                      },
                      onChanged: (value) {
                        final parsed = int.tryParse(value);
                        if (parsed != null) {
                          setState(() {
                            _lowStockThreshold = parsed;
                          });
                        }
                      },
                    ),
                    const SizedBox(height: 24),
                    ElevatedButton(
                      onPressed: _saveSettings,
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 32,
                          vertical: 16,
                        ),
                      ),
                      child: const Text('Сохранить настройки'),
                    ),
                  ],
                ),
              ),
            ),
    );
  }
}