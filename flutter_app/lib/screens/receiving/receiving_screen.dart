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
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Фактическое:'),
                          Text(
                            item.actualQuantity.toString(),
                            style: const TextStyle(fontWeight: FontWeight.w500),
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
              ],
            ),
          );
        },
      ),
    );
  }
}