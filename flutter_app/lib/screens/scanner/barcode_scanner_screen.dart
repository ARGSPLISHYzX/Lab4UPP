import 'dart:io';
import 'package:flutter/material.dart';
import 'package:qr_code_scanner/qr_code_scanner.dart';
import '../../services/api_service.dart';
import '../../models/scanned_product.dart';

class BarcodeScannerScreen extends StatefulWidget {
  final Function(String barcode, {ScannedProduct? product})? onBarcodeScanned;

  const BarcodeScannerScreen({super.key, this.onBarcodeScanned});

  @override
  State<BarcodeScannerScreen> createState() => _BarcodeScannerScreenState();
}

class _BarcodeScannerScreenState extends State<BarcodeScannerScreen> {
  final GlobalKey qrKey = GlobalKey(debugLabel: 'QR');
  QRViewController? controller;
  Barcode? scannedBarcode;
  String? lastScannedCode;
  final ApiService apiService = ApiService();
  ScannedProduct? foundProduct;
  Map<String, dynamic>? foundLocation;
  bool isSearching = false;

  @override
  void reassemble() {
    super.reassemble();
    if (Platform.isAndroid) {
      controller!.pauseCamera();
    } else if (Platform.isIOS) {
      controller!.resumeCamera();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Сканер штрихкодов'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: Column(
        children: [
          Expanded(
            flex: 4,
            child: QRView(
              key: qrKey,
              onQRViewCreated: _onQRViewCreated,
              overlay: QrScannerOverlayShape(
                borderColor: Colors.red,
                borderRadius: 10,
                borderLength: 30,
                borderWidth: 10,
                cutOutSize: 300,
              ),
              onPermissionSet: (ctrl, p) => _onPermissionSet(context, ctrl, p),
            ),
          ),
          Expanded(
            flex: 1,
            child: Container(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  if (isSearching)
                    const CircularProgressIndicator()
                  else if (foundProduct != null)
                    Column(
                      children: [
                        Text(
                          'Товар: ${foundProduct!.name}',
                          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                        ),
                        Text('SKU: ${foundProduct!.sku}'),
                        Text('Категория: ${foundProduct!.category}'),
                      ],
                    )
                  else if (foundLocation != null)
                    Column(
                      children: [
                        Text(
                          'Ячейка: ${foundLocation!['code']}',
                          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                        ),
                        if (foundLocation!['name'] != null)
                          Text('Название: ${foundLocation!['name']}'),
                      ],
                    )
                  else if (scannedBarcode != null)
                    Text(
                      'Распознан: ${scannedBarcode!.code}',
                      style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                    )
                  else
                    const Text('Наведите камеру на штрихкод'),
                  ElevatedButton(
                    onPressed: () async {
                      if (scannedBarcode?.code != null && scannedBarcode!.code != lastScannedCode) {
                        lastScannedCode = scannedBarcode!.code;
                        await _lookupScannedCode(lastScannedCode!);
                      }

                      if (foundProduct != null) {
                        widget.onBarcodeScanned?.call(lastScannedCode!, product: foundProduct);
                        Navigator.pop(context); // Close scanner screen
                      } else if (foundLocation != null) {
                        // For location, just pass the code
                        widget.onBarcodeScanned?.call(lastScannedCode!, product: null);
                        Navigator.pop(context); // Close scanner screen
                      } else {
                        // If nothing was found, just pass the raw code
                        widget.onBarcodeScanned?.call(lastScannedCode!);
                        Navigator.pop(context); // Close scanner screen
                      }
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.red,
                      foregroundColor: Colors.white,
                    ),
                    child: const Text('Использовать код'),
                  ),
                  ElevatedButton(
                    onPressed: () {
                      Navigator.pop(context); // Go back without result
                    },
                    child: const Text('Отмена'),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _lookupScannedCode(String code) async {
    setState(() {
      isSearching = true;
      foundProduct = null;
      foundLocation = null;
    });

    try {
      // First, try to find as a product SKU
      final product = await apiService.getProductBySku(code);
      if (product != null) {
        setState(() {
          foundProduct = product;
          isSearching = false;
        });
        return;
      }

      // If not found as product, try to find as location code
      final location = await apiService.getLocationByCode(code);
      if (location != null) {
        setState(() {
          foundLocation = location;
          isSearching = false;
        });
        return;
      }

      // If neither was found, just show the raw code
      setState(() {
        isSearching = false;
      });
    } catch (e) {
      setState(() {
        isSearching = false;
      });
      print('Error looking up scanned code: $e');
    }
  }

  void _onQRViewCreated(QRViewController controller) {
    this.controller = controller;
    controller.scannedDataStream.listen((barcode) async {
      if (mounted && barcode.code != lastScannedCode) {
        lastScannedCode = barcode.code;
        setState(() {
          scannedBarcode = barcode;
        });

        // Automatically lookup the scanned code
        await _lookupScannedCode(barcode.code);
      }
    });
  }

  void _onPermissionSet(BuildContext context, QRViewController ctrl, bool p) {
    if (!p) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Камера не разрешена')),
      );
    }
  }

  @override
  void dispose() {
    controller?.dispose();
    super.dispose();
  }
}