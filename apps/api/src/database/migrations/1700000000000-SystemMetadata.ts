import { MigrationInterface, QueryRunner } from 'typeorm';

export class SystemMetadata1700000000000 implements MigrationInterface {
  name = 'SystemMetadata1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS system_metadata (
        key varchar(120) PRIMARY KEY,
        value jsonb NOT NULL DEFAULT '{}'::jsonb,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`
      INSERT INTO system_metadata (key, value)
      VALUES ('schema_version', '{"phase":"foundation","version":"0.1.0"}'::jsonb)
      ON CONFLICT (key) DO NOTHING
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS system_metadata');
  }
}
