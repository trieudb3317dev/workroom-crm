import { MigrationInterface, QueryRunner } from 'typeorm';

/** Adds the resource tables needed by the collaboration and operations roadmap. */
export class WorkroomExtendedResources1766100000000 implements MigrationInterface {
  name = 'WorkroomExtendedResources1766100000000';

  public async up(q: QueryRunner): Promise<void> {
    const resources = ['teams', 'documents', 'support_tickets', 'automations', 'integrations'];
    for (const table of resources) {
      await q.query(`
        CREATE TABLE ${table} (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
          title varchar(240) NOT NULL,
          description text,
          status varchar(40) NOT NULL DEFAULT 'open',
          parent_id uuid,
          assignee_id uuid REFERENCES users(id) ON DELETE SET NULL,
          due_at timestamptz,
          attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
          created_by uuid NOT NULL REFERENCES users(id),
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now(),
          archived_at timestamptz
        )
      `);
      await q.query(`CREATE INDEX idx_${table}_org_created ON ${table}(organization_id, created_at DESC)`);
      await q.query(`CREATE INDEX idx_${table}_org_status ON ${table}(organization_id, status)`);
    }

    await q.query(`
      CREATE TABLE audit_logs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        actor_id uuid REFERENCES users(id) ON DELETE SET NULL,
        action varchar(80) NOT NULL,
        resource varchar(80) NOT NULL,
        resource_id uuid,
        metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX idx_audit_logs_org_created ON audit_logs(organization_id, created_at DESC);
    `);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query('DROP TABLE IF EXISTS audit_logs');
    for (const table of ['integrations', 'automations', 'support_tickets', 'documents', 'teams']) {
      await q.query(`DROP TABLE IF EXISTS ${table}`);
    }
  }
}
