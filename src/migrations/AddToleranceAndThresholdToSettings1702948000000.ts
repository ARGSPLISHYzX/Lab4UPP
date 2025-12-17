import { MigrationInterface, QueryRunner, Table, TableColumn } from 'typeorm';

export class AddToleranceAndThresholdToSettings1702948000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add inventory_tolerance column to settings table
    await queryRunner.addColumn(
      'settings',
      new TableColumn({
        name: 'inventory_tolerance',
        type: 'decimal',
        precision: 5,
        scale: 4,
        default: 0.0500,
        isNullable: true,
      })
    );

    // Add low_stock_threshold column to settings table
    await queryRunner.addColumn(
      'settings',
      new TableColumn({
        name: 'low_stock_threshold',
        type: 'integer',
        default: 10,
        isNullable: true,
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('settings', 'inventory_tolerance');
    await queryRunner.dropColumn('settings', 'low_stock_threshold');
  }
}