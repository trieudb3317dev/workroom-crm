import { MigrationInterface, QueryRunner } from 'typeorm';

export class WorkroomCore1766000000000 implements MigrationInterface {
  name = 'WorkroomCore1766000000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);

    await q.query(`
      CREATE TABLE users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        email varchar(320) NOT NULL UNIQUE,
        password_hash varchar(255) NOT NULL,
        full_name varchar(160) NOT NULL,
        avatar_url text,
        is_active boolean NOT NULL DEFAULT true,
        email_verified_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE organizations (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(180) NOT NULL,
        slug varchar(200) NOT NULL UNIQUE,
        created_by uuid NOT NULL REFERENCES users(id),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE organization_memberships (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        role varchar(24) NOT NULL CHECK (role IN ('owner','admin','manager','member','guest')),
        status varchar(24) NOT NULL DEFAULT 'active' CHECK (status IN ('active','invited','suspended')),
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (organization_id, user_id)
      );
      CREATE INDEX idx_memberships_user ON organization_memberships(user_id);
      CREATE TABLE refresh_sessions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        token_hash varchar(128) NOT NULL UNIQUE,
        expires_at timestamptz NOT NULL,
        revoked_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX idx_refresh_sessions_user ON refresh_sessions(user_id);

      CREATE TABLE organization_invitations (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        email varchar(320) NOT NULL,
        role varchar(24) NOT NULL CHECK (role IN ('admin','manager','member','guest')),
        token_hash varchar(128) NOT NULL UNIQUE,
        invited_by uuid NOT NULL REFERENCES users(id),
        expires_at timestamptz NOT NULL,
        accepted_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    const resources = [
      'contacts','companies','leads','deals','pipelines','sales_activities',
      'projects','tasks','milestones','comments','messages','notifications','activity_events'
    ];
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
      INSERT INTO system_metadata (key, value)
      VALUES ('phase_3_6', '{"phase":"identity-crm-work-collaboration","version":"0.4.0"}'::jsonb)
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
    `);
  }

  public async down(q: QueryRunner): Promise<void> {
    const resources = [
      'activity_events','notifications','messages','comments','milestones','tasks','projects',
      'sales_activities','deals','leads','pipelines','companies','contacts'
    ];
    for (const table of resources) await q.query(`DROP TABLE IF EXISTS ${table}`);
    await q.query(`
      DROP TABLE IF EXISTS organization_invitations;
      DROP TABLE IF EXISTS refresh_sessions;
      DROP TABLE IF EXISTS organization_memberships;
      DROP TABLE IF EXISTS organizations;
      DROP TABLE IF EXISTS users;
    `);
  }
}
