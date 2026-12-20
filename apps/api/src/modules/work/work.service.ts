import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { RESOURCE_TABLES, WorkResource, WORK_RESOURCES } from './work.resources';
import { AuthenticatedUser } from '../auth/auth.types';

const WRITE_ROLES = new Set(['owner', 'admin', 'manager', 'member']);

@Injectable()
export class WorkService {
  constructor(private readonly db: DataSource) {}

  private table(resource: string) {
    if (!WORK_RESOURCES.includes(resource as WorkResource)) throw new NotFoundException('Unknown workspace resource');
    return RESOURCE_TABLES[resource as WorkResource];
  }

  private assertWrite(user: AuthenticatedUser) {
    if (!WRITE_ROLES.has(user.role)) throw new ForbiddenException('Your role cannot modify workspace records');
  }

  private async recordAudit(manager: EntityManager, user: AuthenticatedUser, action: string, resource: string, resourceId: string, metadata: Record<string, unknown> = {}) {
    await manager.query(
      `INSERT INTO audit_logs(organization_id,actor_id,action,resource,resource_id,metadata) VALUES($1,$2,$3,$4,$5,$6::jsonb)`,
      [user.organizationId, user.sub, action, resource, resourceId, JSON.stringify(metadata)]
    );
  }

  async list(resource: string, user: AuthenticatedUser, query: { search?: string; status?: string; limit?: number; offset?: number }) {
    const table = this.table(resource);
    const limit = Math.min(Math.max(Number(query.limit ?? 50), 1), 100);
    const offset = Math.max(Number(query.offset ?? 0), 0);
    const params: any[] = [user.organizationId];
    let where = 'organization_id=$1 AND archived_at IS NULL';
    if (query.status) {
      params.push(query.status);
      where += ` AND status=$${params.length}`;
    }
    if (query.search) {
      params.push(`%${query.search}%`);
      where += ` AND (title ILIKE $${params.length} OR description ILIKE $${params.length})`;
    }
    params.push(limit, offset);
    return this.db.query(
      `SELECT id,title,description,status,parent_id AS "parentId",assignee_id AS "assigneeId",
              due_at AS "dueAt",attributes,created_by AS "createdBy",created_at AS "createdAt",updated_at AS "updatedAt"
       FROM ${table} WHERE ${where} ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
  }

  async get(resource: string, id: string, user: AuthenticatedUser) {
    const table = this.table(resource);
    const rows = await this.db.query(
      `SELECT id,title,description,status,parent_id AS "parentId",assignee_id AS "assigneeId",
              due_at AS "dueAt",attributes,created_by AS "createdBy",created_at AS "createdAt",updated_at AS "updatedAt"
       FROM ${table} WHERE id=$1 AND organization_id=$2 AND archived_at IS NULL`,
      [id, user.organizationId]
    );
    if (!rows[0]) throw new NotFoundException('Record not found');
    return rows[0];
  }

  async create(resource: string, user: AuthenticatedUser, body: any) {
    this.assertWrite(user);
    const table = this.table(resource);
    if (!body?.title || typeof body.title !== 'string' || !body.title.trim()) {
      throw new BadRequestException('title is required');
    }
    return this.db.transaction(async (manager) => {
      const rows = await manager.query(
        `INSERT INTO ${table}
         (organization_id,title,description,status,parent_id,assignee_id,due_at,attributes,created_by)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9)
         RETURNING id,title,description,status,parent_id AS "parentId",assignee_id AS "assigneeId",
                   due_at AS "dueAt",attributes,created_at AS "createdAt"`,
        [user.organizationId, body.title.trim(), body.description ?? null, body.status ?? 'open',
          body.parentId ?? null, body.assigneeId ?? null, body.dueAt ?? null,
          JSON.stringify(body.attributes ?? {}), user.sub]
      );
      await this.recordAudit(manager, user, 'created', resource, rows[0].id, { title: rows[0].title });
      return rows[0];
    });
  }

  async update(resource: string, id: string, user: AuthenticatedUser, body: any) {
    this.assertWrite(user);
    const table = this.table(resource);
    const allowed = ['title', 'description', 'status', 'parentId', 'assigneeId', 'dueAt', 'attributes'];
    const fields = Object.keys(body ?? {}).filter((key) => allowed.includes(key));
    if (!fields.length) throw new BadRequestException('No editable fields supplied');
    const columnMap: Record<string, string> = {
      title: 'title', description: 'description', status: 'status', parentId: 'parent_id',
      assigneeId: 'assignee_id', dueAt: 'due_at', attributes: 'attributes'
    };
    const values: any[] = [];
    const assignments = fields.map((field) => {
      values.push(field === 'attributes' ? JSON.stringify(body[field]) : body[field]);
      const placeholder = `$${values.length}`;
      return `${columnMap[field]}=${field === 'attributes' ? `${placeholder}::jsonb` : placeholder}`;
    });
    values.push(id, user.organizationId);
    return this.db.transaction(async (manager) => {
      const rows = await manager.query(
        `UPDATE ${table} SET ${assignments.join(',')},updated_at=now()
         WHERE id=$${values.length - 1} AND organization_id=$${values.length} AND archived_at IS NULL
         RETURNING id,title,description,status,parent_id AS "parentId",assignee_id AS "assigneeId",
                   due_at AS "dueAt",attributes,updated_at AS "updatedAt"`,
        values
      );
      if (!rows[0]) throw new NotFoundException('Record not found');
      await this.recordAudit(manager, user, 'updated', resource, id, { fields });
      return rows[0];
    });
  }

  async archive(resource: string, id: string, user: AuthenticatedUser) {
    this.assertWrite(user);
    const table = this.table(resource);
    return this.db.transaction(async (manager) => {
      const rows = await manager.query(
        `UPDATE ${table} SET archived_at=now(),updated_at=now()
         WHERE id=$1 AND organization_id=$2 AND archived_at IS NULL RETURNING id`,
        [id, user.organizationId]
      );
      if (!rows[0]) throw new NotFoundException('Record not found');
      await this.recordAudit(manager, user, 'archived', resource, id);
      return { id, archived: true };
    });
  }
}
