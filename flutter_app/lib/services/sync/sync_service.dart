import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:hive/hive.dart';
import '../models/offline/offline_operation.dart';
import '../services/api_service.dart';

class SyncService {
  final ApiService apiService = ApiService();
  final Box<OfflineOperation> operationBox;

  SyncService(this.operationBox);

  /// Checks if the device is connected to the internet
  Future<bool> isConnected() async {
    var connectivityResult = await (Connectivity().checkConnectivity());
    return connectivityResult != ConnectivityResult.none;
  }

  /// Synchronizes all offline operations when internet is available
  Future<void> syncPendingOperations() async {
    if (!await isConnected()) {
      return; // No connection, can't sync
    }

    // Get all unsynced operations
    final List<OfflineOperation> pendingOps = operationBox.values
        .where((operation) => !operation.synced)
        .toList();

    for (OfflineOperation operation in pendingOps) {
      try {
        // Attempt to sync the operation based on its type
        await _syncSingleOperation(operation);
        
        // Mark as synced if successful
        await _markAsSynced(operation);
      } catch (e) {
        // Log the error but continue with other operations
        print('Error syncing operation ${operation.id}: $e');
        // Optionally, you could mark it as needing retry or with an error flag
      }
    }
  }

  /// Syncs a single operation based on its type
  Future<void> _syncSingleOperation(OfflineOperation operation) async {
    switch (operation.type) {
      case OperationType.incoming:
        // Send to incoming endpoint
        await _sendIncomingOperation(operation);
        break;
      case OperationType.expense:
        // Send to expense endpoint
        await _sendExpenseOperation(operation);
        break;
      case OperationType.movement:
        // Send to movement endpoint
        await _sendMovementOperation(operation);
        break;
    }
  }

  /// Marks an operation as synced in the local store
  Future<void> _markAsSynced(OfflineOperation operation) async {
    final updatedOp = OfflineOperation(
      id: operation.id,
      type: operation.type,
      productId: operation.productId,
      batchId: operation.batchId,
      locationId: operation.locationId,
      fromLocationId: operation.fromLocationId,
      toLocationId: operation.toLocationId,
      quantity: operation.quantity,
      note: operation.note,
      timestamp: operation.timestamp,
      synced: true,
    );
    
    await operationBox.put(operation.id, updatedOp);
  }

  /// Sends an incoming operation to the server
  Future<void> _sendIncomingOperation(OfflineOperation operation) async {
    // Example implementation - would depend on your API
    final Map<String, dynamic> payload = {
      'productId': operation.productId,
      'batchId': operation.batchId,
      'locationId': operation.locationId,
      'quantity': operation.quantity,
      'timestamp': operation.timestamp.toIso8601String(),
      'note': operation.note,
    };
    
    // This would be an actual API call
    // await apiService.createIncoming(payload);
  }

  /// Sends an expense operation to the server
  Future<void> _sendExpenseOperation(OfflineOperation operation) async {
    // Example implementation - would depend on your API
    final Map<String, dynamic> payload = {
      'productId': operation.productId,
      'batchId': operation.batchId,
      'locationId': operation.locationId,
      'quantity': operation.quantity,
      'timestamp': operation.timestamp.toIso8601String(),
      'note': operation.note,
    };
    
    // This would be an actual API call
    // await apiService.createExpense(payload);
  }

  /// Sends a movement operation to the server
  Future<void> _sendMovementOperation(OfflineOperation operation) async {
    // Example implementation - would depend on your API
    final Map<String, dynamic> payload = {
      'batchId': operation.batchId,
      'fromLocationId': operation.fromLocationId,
      'toLocationId': operation.toLocationId,
      'quantity': operation.quantity,
      'timestamp': operation.timestamp.toIso8601String(),
      'note': operation.note,
    };
    
    // This would be an actual API call
    // await apiService.createMovement(payload);
  }

  /// Starts listening for connectivity changes to trigger sync
  StreamSubscription<ConnectivityResult> startAutoSync() {
    return Connectivity().onConnectivityChanged.listen((ConnectivityResult result) {
      if (result != ConnectivityResult.none) {
        // Internet is available, attempt to sync
        syncPendingOperations().catchError((error) {
          print('Error during auto-sync: $error');
        });
      }
    });
  }
}