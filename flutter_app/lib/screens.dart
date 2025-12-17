import 'package:flutter/material.dart';
import 'package:file_saver/file_saver.dart';
import 'services/api_service.dart';
import 'helpers/auth_helper.dart';
import 'dart:typed_data';
import 'screens/settings/settings_screen.dart';

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Главная'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Главная'),
      ),
    );
  }
}

class ReceiptPage extends StatelessWidget {
  const ReceiptPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Приход'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Приход'),
      ),
    );
  }
}

class ExpensePage extends StatelessWidget {
  const ExpensePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Расход'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Расход'),
      ),
    );
  }
}

class InventoryPage extends StatelessWidget {
  const InventoryPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Инвентаризация'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Инвентаризация'),
      ),
    );
  }
}

class ReportsPage extends StatefulWidget {
  const ReportsPage({super.key});

  @override
  State<ReportsPage> createState() => _ReportsPageState();
}

class _ReportsPageState extends State<ReportsPage> {
  final ApiService _apiService = ApiService();
  bool _isLoadingDashboard = true;
  bool _isLoadingMovementHistory = true;
  int _totalStock = 0;
  int _expiredBatchesCount = 0;
  int _recentMovementsCount = 0;
  List<MovementHistoryItem> _movements = [];

  @override
  void initState() {
    super.initState();
    _loadDashboardData();
    _loadMovementHistory();
  }

  Future<void> _loadDashboardData() async {
    try {
      setState(() {
        _isLoadingDashboard = true;
      });

      final dashboardData = await _apiService.getDashboardData();
      setState(() {
        _totalStock = dashboardData.totalStock;
        _expiredBatchesCount = dashboardData.expiredBatchesCount;
        _recentMovementsCount = dashboardData.recentMovementsCount;
        _isLoadingDashboard = false;
      });
    } catch (e) {
      setState(() {
        _isLoadingDashboard = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error loading dashboard: $e')),
      );
    }
  }

  Future<void> _loadMovementHistory() async {
    try {
      setState(() {
        _isLoadingMovementHistory = true;
      });

      final movements = await _apiService.getMovementHistory();
      setState(() {
        _movements = movements;
        _isLoadingMovementHistory = false;
      });
    } catch (e) {
      setState(() {
        _isLoadingMovementHistory = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error loading movement history: $e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 2, // Dashboard and Movement History tabs
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Отчёты'),
          backgroundColor: Theme.of(context).primaryColor,
          foregroundColor: Colors.white,
          bottom: const TabBar(
            tabs: [
              Tab(text: 'Дашборд'),
              Tab(text: 'История перемещений'),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            _buildDashboardTab(),
            _buildMovementHistoryTab(),
          ],
        ),
        floatingActionButton: FloatingActionButton(
          onPressed: () async {
            await _downloadStockReport();
          },
          child: const Icon(Icons.download),
        ),
      ),
    );
  }

  Widget _buildDashboardTab() {
    return SingleChildScrollView(
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Дашборд',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            // Stocks Card
            Card(
              elevation: 4,
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Остатки',
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        const Icon(Icons.inventory, color: Colors.blue),
                        const SizedBox(width: 8),
                        Text(
                          _isLoadingDashboard ? 'Загрузка...' : '$_totalStock',
                          style: const TextStyle(fontSize: 16),
                        ),
                        const Spacer(),
                        ElevatedButton(
                          onPressed: _isLoadingDashboard ? null : () async {
                            await _downloadStockReport();
                          },
                          child: const Text('Скачать'),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            // Expiry Card
            Card(
              elevation: 4,
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Просрочка',
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        const Icon(Icons.block, color: Colors.red),
                        const SizedBox(width: 8),
                        Text(
                          _isLoadingDashboard ? 'Загрузка...' : '$_expiredBatchesCount',
                          style: const TextStyle(fontSize: 16),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            // Movements Card
            Card(
              elevation: 4,
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Движения',
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        const Icon(Icons.trending_flat, color: Colors.green),
                        const SizedBox(width: 8),
                        Text(
                          _isLoadingDashboard ? 'Загрузка...' : '$_recentMovementsCount',
                          style: const TextStyle(fontSize: 16),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMovementHistoryTab() {
    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'История перемещений',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          // Movement history table will go here
          Expanded(
            child: Card(
              elevation: 4,
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'История перемещений партий',
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 16),
                    if (_isLoadingMovementHistory)
                      const Center(child: CircularProgressIndicator())
                    else
                      Expanded(
                        child: DataTable(
                          headingTextStyle: const TextStyle(
                            fontWeight: FontWeight.bold,
                          ),
                          columns: const [
                            DataColumn(
                              label: Text('Дата'),
                            ),
                            DataColumn(
                              label: Text('Партия (артикул)'),
                            ),
                            DataColumn(
                              label: Text('Откуда'),
                            ),
                            DataColumn(
                              label: Text('Куда'),
                            ),
                          ],
                          rows: _movements.map((movement) {
                            return DataRow(
                              cells: [
                                DataCell(
                                  Text(
                                    movement.movedAt.toString().split('.')[0],
                                  ),
                                ),
                                DataCell(
                                  Text(movement.sku),
                                ),
                                DataCell(
                                  Text(movement.fromLocationCode),
                                ),
                                DataCell(
                                  Text(movement.toLocationCode),
                                ),
                              ],
                            );
                          }).toList(),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _downloadStockReport() async {
    try {
      // Show a loading indicator
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Загрузка отчёта...')),
      );

      // Get the API token from shared preferences
      final token = await AuthHelper.getToken();
      if (token == null) {
        throw Exception('Authentication token not found');
      }

      await _apiService.setAuthToken(token);

      final bytes = await _apiService.downloadStockReport();

      await FileSaver.instance.saveAs(
        name: 'stock_report.xlsx',
        bytes: bytes,
        ext: 'xlsx',
      );

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Отчёт успешно загружен!')),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Ошибка при загрузке отчёта: $e')),
      );
    }
  }
}