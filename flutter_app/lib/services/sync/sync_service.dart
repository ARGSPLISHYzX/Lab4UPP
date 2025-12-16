import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/material.dart';
import 'package:hive/hive.dart';
import '../models/offline/offline_operation.dart';
import '../services/api_service.dart';

class ConflictInfo {
  final String operationId;
  final String conflictType;
  final String details;
  final DateTime timestamp;

  ConflictInfo({
    required this.operationId,
    required this.conflictType,
    required this.details,
    required this.timestamp,
  });
}

class SyncService {
  final ApiService apiService = ApiService();
  final Box<OfflineOperation> operationBox;
  final List<ConflictInfo> conflictQueue = [];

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
        // Handle the conflict by adding to the conflict queue
        String errorMsg = e.toString();

        if (e is Exception) {
          errorMsg = e.toString();
        } else if (e is String) {
          errorMsg = e;
        }

        final conflictInfo = ConflictInfo(
          operationId: operation.id,
          conflictType: 'sync_error',
          details: errorMsg,
          timestamp: DateTime.now(),
        );

        conflictQueue.add(conflictInfo);

        // Show notification to user about the conflict
        _showConflictNotification(operation, errorMsg);
      }
    }
  }

  /// Syncs a single operation based on its type
  Future<void> _syncSingleOperation(OfflineOperation operation) async {
    try {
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
    } catch (e) {
      // If there's a specific conflict error (e.g., 409 Conflict), handle it differently
      if (_isConflictError(e)) {
        _handleConflict(operation, e);
        throw e; // Re-throw to be caught by the outer handler
      }
      rethrow; // Re-throw other errors
    }
  }

  /// Checks if the error indicates a data conflict
  bool _isConflictError(dynamic error) {
    // This is a simplified check - in real implementation,
    // you'd check HTTP status codes, exception types, etc.
    if (error is String) {
      return error.toLowerCase().contains('conflict') ||
             error.toLowerCase().contains('already exist') ||
             error.toLowerCase().contains('duplicate');
    }
    // Add more sophisticated checks here if needed
    return false;
  }

  /// Handles a data conflict situation
  void _handleConflict(OfflineOperation operation, dynamic error) {
    final conflictInfo = ConflictInfo(
      operationId: operation.id,
      conflictType: 'data_conflict',
      details: error.toString(),
      timestamp: DateTime.now(),
    );

    conflictQueue.add(conflictInfo);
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

  /// Shows a notification to the user about a conflict
  void _showConflictNotification(OfflineOperation operation, String error) {
    // In a real app, this would use platform-specific notification mechanisms
    // like flutter_local_notifications
    print('CONFLICT NOTIFICATION: Operation ${operation.id} failed with error: $error');

    // This could also update a UI element or trigger a callback
    // to notify the user via a snackbar, etc.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      // Show a snackbar or other UI notification if context is available
      // This is just a placeholder for the concept
    });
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

  /// Gets all queued conflicts
  List<ConflictInfo> getConflicts() {
    return conflictQueue.toList();
  }

  /// Clears the conflict queue
  void clearConflicts() {
    conflictQueue.clear();
  }
}