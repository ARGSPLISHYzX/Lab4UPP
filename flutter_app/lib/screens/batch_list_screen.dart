import 'package:flutter/material.dart';
import '../models/batch.dart';

class BatchListScreen extends StatefulWidget {
  // Sample data - in a real app, this would come from an API
  final List<Batch> batches = [
    Batch(
      id: 1,
      productId: 101,
      productSku: 'ELEC-001',
      productName: 'Смартфон XYZ',
      productionDate: DateTime(2023, 6, 15),
      expiryDate: DateTime(2025, 6, 15),
      quantity: 50,
      isExpired: false,
    ),
    Batch(
      id: 2,
      productId: 102,
      productSku: 'FOOD-002',
      productName: 'Молоко',
      productionDate: DateTime(2023, 1, 1),
      expiryDate: DateTime(2023, 12, 31),
      quantity: 120,
      isExpired: true, // Expired
    ),
    Batch(
      id: 3,
      productId: 103,
      productSku: 'CLOT-003',
      productName: 'Футболка',
      productionDate: DateTime(2024, 1, 10),
      expiryDate: DateTime(2026, 1, 10),
      quantity: 80,
      isExpired: false,
    ),
    Batch(
      id: 4,
      productId: 104,
      productSku: 'FOOD-004',
      productName: 'Йогурт',
      productionDate: DateTime(2023, 11, 15),
      expiryDate: DateTime(2023, 12, 15),
      quantity: 200,
      isExpired: true, // Expired
    ),
  ];

  BatchListScreen({super.key});

  @override
  State<BatchListScreen> createState() => _BatchListScreenState();
}

class _BatchListScreenState extends State<BatchListScreen> {
  Batch? selectedBatch;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Складские остатки'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: Column(
        children: [
          // Dropdown to select a batch manually
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: DropdownButtonFormField<Batch>(
              value: selectedBatch,
              decoration: const InputDecoration(
                labelText: 'Выберите партию вручную (отличную от FIFO)',
                border: OutlineInputBorder(),
              ),
              items: widget.batches.map((batch) {
                return DropdownMenuItem<Batch>(
                  value: batch,
                  child: Text('${batch.productSku} - ${batch.productName} (ID: ${batch.id})'),
                );
              }).toList(),
              onChanged: (Batch? newValue) {
                setState(() {
                  selectedBatch = newValue;
                });
              },
            ),
          ),
          // List of all batches with stock information
          Expanded(
            child: ListView.builder(
              itemCount: widget.batches.length,
              itemBuilder: (context, index) {
                final batch = widget.batches[index];
                final isSelected = selectedBatch?.id == batch.id;

                return Card(
                  margin: const EdgeInsets.all(8.0),
                  color: isSelected ? Colors.blue[50] : null, // Highlight selected batch
                  child: ListTile(
                    leading: batch.isExpired
                        ? Container(
                            width: 16,
                            height: 16,
                            decoration: const BoxDecoration(
                              color: Colors.red,
                              shape: BoxShape.circle,
                            ),
                          )
                        : const Icon(Icons.inventory, color: Colors.green),
                    title: Text('${batch.productSku} - ${batch.productName}'),
                    subtitle: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Артикул: ${batch.productSku}'),
                        Text('Кол-во: ${batch.quantity}'),
                        Text('Производство: ${batch.productionDate.day}.${batch.productionDate.month}.${batch.productionDate.year}'),
                        Text('До: ${batch.expiryDate.day}.${batch.expiryDate.month}.${batch.expiryDate.year}'),
                      ],
                    ),
                    trailing: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        batch.isExpired
                            ? const Icon(Icons.warning, color: Colors.red)
                            : const Icon(Icons.check_circle, color: Colors.green),
                        const SizedBox(height: 4),
                        if (batch.productionDate.isAfter(DateTime.now().subtract(const Duration(days: 30))))
                          const Text('FIFO', style: TextStyle(color: Colors.orange, fontSize: 10)),
                      ],
                    ),
                    tileColor: batch.isExpired ? Colors.red[50] : null,
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}