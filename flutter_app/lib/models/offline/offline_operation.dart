import 'package:hive/hive.dart';

part 'offline_operation.g.dart';

@HiveType(typeId: 0)
enum OperationType {
  @HiveField(0)
  incoming,
  @HiveField(1)
  expense,
  @HiveField(2)
  movement,
}

@HiveType(typeId: 1)
class OfflineOperation {
  @HiveField(0)
  final String id;

  @HiveField(1)
  final OperationType type;

  @HiveField(2)
  final int? productId;

  @HiveField(3)
  final int? batchId;

  @HiveField(4)
  final int? locationId;

  @HiveField(5)
  final int? fromLocationId;

  @HiveField(6)
  final int? toLocationId;

  @HiveField(7)
  final int quantity;

  @HiveField(8)
  final String? note;

  @HiveField(9)
  final DateTime timestamp;

  @HiveField(10)
  final bool synced;

  OfflineOperation({
    required this.id,
    required this.type,
    this.productId,
    this.batchId,
    this.locationId,
    this.fromLocationId,
    this.toLocationId,
    required this.quantity,
    this.note,
    required this.timestamp,
    this.synced = false,
  });
}