import 'package:flutter/material.dart';
import '../models/incoming_document_item.dart';

class ReceivingScreen extends StatefulWidget {
  final int documentId;
  final List<IncomingDocumentItem> items;

  const ReceivingScreen({
    super.key,
    required this.documentId,
    required this.items,
  });

  @override
  State<ReceivingScreen> createState() => _ReceivingScreenState();
}

class _ReceivingScreenState extends State<ReceivingScreen> {
  late List<IncomingDocumentItem> items;

  @override
  void initState() {
    super.initState();
    items = widget.items;
  }

  Color getStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'exact_match':
        return Colors.green;
      case 'over_received':
        return Colors.orange;
      case 'under_received':
        return Colors.red;
      case 'zero_expected':
        return Colors.blue;
      default:
        return Colors.grey;
    }
  }

  IconData getStatusIcon(String status) {
    switch (status.toLowerCase()) {
      case 'exact_match':
        return Icons.check_circle;
      case 'over_received':
        return Icons.warning;
      case 'under_received':
        return Icons.warning;
      case 'zero_expected':
        return Icons.info;
      default:
        return Icons.help;
    }
  }

  String _calculateStatus(int expected, int actual) {
    final diff = actual - expected;
    if (expected == 0 && actual > 0) {
      return 'over_received';
    } else if (actual > expected) {
      return 'over_received';
    } else if (actual < expected) {
      return 'under_received';
    } else if (expected == 0) {
      return 'zero_expected';
    }
    return 'exact_match';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Приемка товара'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: ListView.builder(
        itemCount: items.length,
        itemBuilder: (BuildContext context, int index) {
          final item = items[index];
          final color = getStatusColor(item.status);
          final icon = getStatusIcon(item.status);

          return Card(
            elevation: 4,
            margin: const EdgeInsets.all(8.0),
            color: item.status == 'exact_match' 
                ? null 
                : (item.status == 'over_received' 
                    ? Colors.orange[50] 
                    : (item.status == 'under_received' 
                        ? Colors.red[50] 
                        : Colors.blue[50])),
            child: ExpansionTile(
              leading: Icon(icon, color: color),
              title: Text(
                item.productName,
                style: TextStyle(
                  color: color,
                  fontWeight: FontWeight.bold,
                ),
              ),
              subtitle: Text(
                'Ожидаемое: ${item.expectedQuantity}, Фактическое: ${item.actualQuantity}',
              ),
              children: [
                Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Артикул:'),
                          Text(item.productSku),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Ожидаемое:'),
                          Text(
                            item.expectedQuantity.toString(),
                            style: const TextStyle(fontWeight: FontWeight.w500),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      // Actual quantity text field
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Фактическое:'),
                          SizedBox(
                            width: 100,
                            child: TextFormField(
                              initialValue: item.actualQuantity.toString(),
                              keyboardType: TextInputType.number,
                              decoration: const InputDecoration(
                                border: OutlineInputBorder(),
                                hintText: '0',
                              ),
                              onChanged: (value) {
                                // Update actual quantity in the item
                                setState(() {
                                  final updatedItem = items.elementAt(index);
                                  items[index] = IncomingDocumentItem(
                                    id: updatedItem.id,
                                    productId: updatedItem.productId,
                                    productName: updatedItem.productName,
                                    productSku: updatedItem.productSku,
                                    expectedQuantity: updatedItem.expectedQuantity,
                                    actualQuantity: int.tryParse(value) ?? 0,
                                    difference: (int.tryParse(value) ?? 0) - updatedItem.expectedQuantity,
                                    variancePercentage: 0, // Recalculate if needed
                                    isMatch: (int.tryParse(value) ?? 0) == updatedItem.expectedQuantity,
                                    status: _calculateStatus(updatedItem.expectedQuantity, int.tryParse(value) ?? 0),
                                  );
                                });
                              },
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Разница:'),
                          Text(
                            item.difference.toString(),
                            style: TextStyle(
                              fontWeight: FontWeight.w500,
                              color: item.difference == 0
                                  ? Colors.green
                                  : (item.difference > 0
                                      ? Colors.orange
                                      : Colors.red),
                            ),
                          ),
                        ],
                      ),
                      if (item.status != 'exact_match') ...[
                        const SizedBox(height: 8),
                        Container(
                          padding: const EdgeInsets.all(8),
                          decoration: BoxDecoration(
                            color: color.withOpacity(0.2),
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: Text(
                            item.status == 'over_received'
                                ? 'Получено больше, чем ожидалось!'
                                : 'Получено меньше, чем ожидалось!',
                            style: TextStyle(
                              color: color,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
                // Show the confirm discrepancy button if there is a discrepancy
                if (item.status != 'exact_match') ...[
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
                    child: Align(
                      alignment: Alignment.centerRight,
                      child: ElevatedButton.icon(
                        onPressed: () {
                          // Handle discrepancy confirmation
                          _confirmDiscrepancy(item);
                        },
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.red,
                          foregroundColor: Colors.white,
                        ),
                        icon: const Icon(Icons.check),
                        label: const Text('Подтвердить расхождение'),
                      ),
                    ),
                  ),
                ],
              ],
            ),
          );
        },
      ),
    );
  }

  void _confirmDiscrepancy(IncomingDocumentItem item) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Подтверждение расхождения'),
          content: Text(
            'Вы уверены, что хотите подтвердить расхождение для товара "${item.productName}"?\n'
            'Ожидаемое: ${item.expectedQuantity}\n'
            'Фактическое: ${item.actualQuantity}\n'
            'Разница: ${item.difference}',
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
                // Confirm discrepancy
                // In real app, this would send data to the server
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('Расхождение для "${item.productName}" подтверждено'),
                    backgroundColor: Colors.green,
                  ),
                );
                Navigator.of(context).pop(); // Close dialog
              },
              child: const Text('Подтвердить'),
            ),
          ],
        );
      },
    );
  }
}