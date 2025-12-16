import 'package:flutter/material.dart';
import '../../models/inventory/inventory_item.dart';

class InventoryCountScreen extends StatefulWidget {
  final int inventoryCheckId;
  final String locationCode;
  final List<InventoryItem> items;

  const InventoryCountScreen({
    Key? key,
    required this.inventoryCheckId,
    required this.locationCode,
    required this.items,
  }) : super(key: key);

  @override
  State<InventoryCountScreen> createState() => _InventoryCountScreenState();
}

class _InventoryCountScreenState extends State<InventoryCountScreen> {
  late List<InventoryItem> _items;
  double _toleranceThreshold = 0.05; // Default to 5%, will be updated from settings

  @override
  void initState() {
    super.initState();
    // Create a copy of the items to allow modification
    _items = List.from(widget.items);
  }

  void _updateActualQuantity(int index, String value) {
    if (value.isEmpty) {
      _items[index].actualQuantity = 0;
    } else {
      final quantity = int.tryParse(value) ?? 0;
      _items[index].actualQuantity = quantity;
    }
    setState(() {}); // Trigger UI update
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Ячейка: ${widget.locationCode}'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: Column(
        children: [
          // Location header
          Container(
            padding: const EdgeInsets.all(16.0),
            color: Colors.grey[200],
            child: Row(
              children: [
                const Icon(Icons.location_on),
                const SizedBox(width: 8),
                Text(
                  'Ячейка: ${widget.locationCode}',
                  style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                ),
              ],
            ),
          ),
          
          // Items list with actual quantity inputs
          Expanded(
            child: ListView.builder(
              itemCount: _items.length,
              itemBuilder: (context, index) {
                final item = _items[index];
                return Card(
                  margin: const EdgeInsets.all(8.0),
                  child: Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Product info
                        Text(
                          '${item.productName} (${item.productSku})',
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 8),
                        
                        // Batch and expiry info
                        Text(
                          'Партия: ${item.batchNumber}, Годен до: ${item.expiryDate.day}.${item.expiryDate.month}.${item.expiryDate.year}',
                          style: const TextStyle(
                            fontSize: 14,
                            color: Colors.grey,
                          ),
                        ),
                        const SizedBox(height: 8),
                        
                        // System vs actual quantity
                        Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'По системе:',
                                    style: TextStyle(
                                      fontSize: 14,
                                      fontWeight: FontWeight.w500,
                                    ),
                                  ),
                                  Text(
                                    '${item.systemQuantity}',
                                    style: const TextStyle(
                                      fontSize: 16,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'Фактически:',
                                    style: TextStyle(
                                      fontSize: 14,
                                      fontWeight: FontWeight.w500,
                                    ),
                                  ),
                                  TextField(
                                    keyboardType: TextInputType.number,
                                    decoration: InputDecoration(
                                      hintText: '0',
                                      border: const OutlineInputBorder(),
                                      contentPadding: const EdgeInsets.symmetric(
                                        horizontal: 12,
                                        vertical: 8,
                                      ),
                                    ),
                                    onChanged: (value) => _updateActualQuantity(index, value),
                                    initialValue: item.actualQuantity.toString(),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
          
          // Submit button
          Container(
            padding: const EdgeInsets.all(16.0),
            width: double.infinity,
            child: ElevatedButton(
              onPressed: _canFinishInventory()
                  ? () {
                      // Here you would submit the count data to the server
                      // For now, just show a confirmation dialog
                      _submitCounts();
                    }
                  : null, // Disable button if discrepancies exceed threshold
              style: ElevatedButton.styleFrom(
                backgroundColor: _canFinishInventory() ? Colors.red : Colors.grey,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text(
                'Подтвердить подсчет',
                style: TextStyle(fontSize: 16),
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _submitCounts() {
    // Calculate discrepancies
    int discrepanciesCount = 0;
    for (final item in _items) {
      if (item.actualQuantity != item.systemQuantity) {
        discrepanciesCount++;
      }
    }

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Подтвердить подсчет'),
          content: Text(
            'Всего позиций: ${_items.length}\n'
            'С расхождениями: $discrepanciesCount\n\n'
            'Отправить данные в систему?',
          ),
          actions: <Widget>[
            TextButton(
              onPressed: () {
                Navigator.of(context).pop(); // Close dialog
              },
              child: const Text('Отмена'),
            ),
            TextButton(
              onPressed: () {
                // Actually submit the counts
                _performSubmit();
                Navigator.of(context).pop(); // Close dialog
              },
              child: const Text('Подтвердить'),
            ),
          ],
        );
      },
    );
  }

  /// Calculates if any discrepancy exceeds the threshold
  bool _canFinishInventory() {
    // Get the tolerance threshold - in a real implementation this would come from settings
    const toleranceThreshold = 0.05; // 5% as default

    for (final item in _items) {
      if (item.systemQuantity == 0 && item.actualQuantity > 0) {
        // Any actual quantity when system expects 0 is a major discrepancy
        return false;
      }

      if (item.systemQuantity > 0) {
        final discrepancyPercent = (item.systemQuantity - item.actualQuantity).abs() / item.systemQuantity;
        if (discrepancyPercent > toleranceThreshold) {
          return false; // Discrepancy exceeds threshold
        }
      }
    }

    return true; // All items are within tolerance
  }

  void _performSubmit() {
    // In a real implementation, this would send the data to the server
    // For now, just show a confirmation message
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Данные инвентаризации отправлены'),
        backgroundColor: Colors.green,
      ),
    );

    // Navigate back to the scan screen or to the main inventory page
    Navigator.pop(context);
  }
}