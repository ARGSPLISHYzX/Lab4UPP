import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateLocationHistoryTable1702748000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'location_history',
        columns: [
          {
            name: 'id',
            type: 'integer',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'batch_id',
            type: 'integer',
            isNullable: true,
          },
          {
            name: 'from_location_id',
            type: 'integer',
            isNullable: true,
          },
          {
            name: 'to_location_id',
            type: 'integer',
            isNullable: true,
          },
          {
            name: 'moved_at',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
        foreignKeys: [
          {
            columnNames: ['batch_id'],
            referencedTableName: 'batches',
            referencedColumnNames: ['id'],
          },
          {
            columnNames: ['from_location_id'],
            referencedTableName: 'locations',
            referencedColumnNames: ['id'],
          },
          {
            columnNames: ['to_location_id'],
            referencedTableName: 'locations',
            referencedColumnNames: ['id'],
          },
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('location_history', true);
  }
}