import 'dart:async';
import 'package:flutter/material.dart';
import 'package:qr_code_scanner/qr_code_scanner.dart';
import '../services/api_service.dart';
import '../models/inventory/inventory_item.dart';

class InventoryScanScreen extends StatefulWidget {
  final int inventoryCheckId;

  const InventoryScanScreen({Key? key, required this.inventoryCheckId}) : super(key: key);

  @override
  State<InventoryScanScreen> createState() => _InventoryScanScreenState();
}

class _InventoryScanScreenState extends State<InventoryScanScreen> {
  final GlobalKey<QrViewController> _qrKey = GlobalKey<QrViewController>();
  Barcode? _scannedLocation;
  bool _isLoading = false;
  List<InventoryItem> _inventoryItems = [];
  String _errorMessage = '';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Инвентаризация'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: Column(
        children: [
          // QR/Barcode Scanner
          Expanded(
            flex: 4,
            child: QRView(
              key: _qrKey,
              onQRViewCreated: _onQRViewCreated,
              overlay: QrScannerOverlayShape(
                borderColor: Colors.red,
                borderRadius: 10,
                borderLength: 30,
                borderWidth: 10,
                cutOutSize: 300,
              ),
            ),
          ),
          // Scanner result area
          Expanded(
            flex: 2,
            child: Container(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                children: [
                  if (_scannedLocation != null)
                    Text(
                      'Отсканировано: ${_scannedLocation!.code}',
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    )
                  else
                    const Text(
                      'Наведите камеру на штрихкод ячейки',
                      style: TextStyle(fontSize: 16),
                    ),
                  
                  const SizedBox(height: 10),
                  
                  if (_isLoading)
                    const CircularProgressIndicator()
                  else if (_errorMessage.isNotEmpty)
                    Text(
                      _errorMessage,
                      style: const TextStyle(color: Colors.red),
                    )
                  else if (_inventoryItems.isNotEmpty)
                    const Text(
                      'Найдены остатки для этой ячейки',
                      style: TextStyle(color: Colors.green),
                    ),
                  
                  const SizedBox(height: 10),
                  
                  ElevatedButton(
                    onPressed: _scannedLocation != null && !_isLoading
                        ? _loadInventoryItems
                        : null,
                    child: const Text('Загрузить остатки'),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _onQRViewCreated(QrViewController controller) {
    controller.scannedDataStream.listen((scanData) {
      if (mounted) {
        setState(() {
          _scannedLocation = scanData;
        });
      }
    });
  }

  Future<void> _loadInventoryItems() async {
    if (_scannedLocation == null) return;

    setState(() {
      _isLoading = true;
      _errorMessage = '';
    });

    try {
      final apiService = ApiService();
      final items = await apiService.getInventoryItems(
        widget.inventoryCheckId,
        _scannedLocation!.code,
      );

      setState(() {
        _inventoryItems = items;
        _isLoading = false;
      });

      // Navigate to the inventory count screen with the loaded items
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (context) => InventoryCountScreen(
            inventoryCheckId: widget.inventoryCheckId,
            locationCode: _scannedLocation!.code,
            items: _inventoryItems,
          ),
        ),
      );
    } catch (e) {
      setState(() {
        _errorMessage = 'Ошибка при загрузке остатков: ${e.toString()}';
        _isLoading = false;
      });
    }
  }

  @override
  void dispose() {
    super.dispose();
  }
}