import 'package:flutter/material.dart';
import '../models/session.dart';

class SessionHistoryScreen extends StatelessWidget {
  // Sample data - in a real app, this would come from a data source
  final List<Session> sessions = [
    Session(
      date: DateTime.now().subtract(const Duration(days: 1)),
      ip: '192.168.1.100',
      success: true,
    ),
    Session(
      date: DateTime.now().subtract(const Duration(days: 2)),
      ip: '203.0.113.5',
      success: false,
    ),
    Session(
      date: DateTime.now().subtract(const Duration(days: 5)),
      ip: '198.51.100.44',
      success: true,
    ),
    Session(
      date: DateTime.now().subtract(const Duration(days: 10)),
      ip: '192.0.2.15',
      success: true,
    ),
    Session(
      date: DateTime.now().subtract(const Duration(days: 15)),
      ip: '203.0.113.21',
      success: false,
    ),
  ];

  SessionHistoryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('История сессий'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: const EdgeInsets.all(8.0),
        child: DataTable(
          columnSpacing: 16,
          columns: const [
            DataColumn(
              label: Text(
                'Дата',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
            DataColumn(
              label: Text(
                'IP',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
            DataColumn(
              label: Text(
                'Результат',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
          ],
          rows: sessions.map((session) {
            return DataRow(
              cells: [
                DataCell(
                  Text(
                    '${session.date.day}.${session.date.month}.${session.date.year} ${session.date.hour}:${session.date.minute.toString().padLeft(2, '0')}',
                  ),
                ),
                DataCell(
                  Text(session.ip),
                ),
                DataCell(
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        session.success ? Icons.check : Icons.close,
                        color: session.success ? Colors.green : Colors.red,
                      ),
                      const SizedBox(width: 8),
                      Text(
                        session.success ? 'Успешно' : 'Ошибка',
                        style: TextStyle(
                          color: session.success ? Colors.green : Colors.red,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            );
          }).toList(),
        ),
      ),
    );
  }
}