import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, IsNull, Repository } from 'typeorm';
import {
  ActivityEventsEntity,
  AutomationsEntity,
  CommentsEntity,
  CompaniesEntity,
  ContactsEntity,
  DealsEntity,
  DocumentsEntity,
  IntegrationsEntity,
  LeadsEntity,
  MessagesEntity,
  MilestonesEntity,
  NotificationsEntity,
  PipelinesEntity,
  ProjectsEntity,
  SalesActivitiesEntity,
  SupportTicketsEntity,
  TasksEntity,
  TeamsEntity,
  AuditLogEntity
} from '../../database/entities';
import { AuthenticatedUser } from '../auth/auth.types';
import { WORK_RESOURCES, WorkResource } from './work.resources';

type WorkRecord = {
  id: string;
  organizationId: string;
  title: string;
  description: string | null;
  status: string;
  parentId: string | null;
  assigneeId: string | null;
  dueAt: Date | null;
  attributes: Record<string, unknown>;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  archivedAt: Date | null;
};

const WRITE_ROLES = new Set(['owner', 'admin', 'manager', 'member']);

@Injectable()
export class WorkService {
  private readonly repositories: Record<WorkResource, Repository<WorkRecord>>;

  constructor(
    @InjectRepository(ContactsEntity) contacts: Repository<ContactsEntity>,
    @InjectRepository(CompaniesEntity) companies: Repository<CompaniesEntity>,
    @InjectRepository(LeadsEntity) leads: Repository<LeadsEntity>,
    @InjectRepository(DealsEntity) deals: Repository<DealsEntity>,
    @InjectRepository(PipelinesEntity) pipelines: Repository<PipelinesEntity>,
    @InjectRepository(SalesActivitiesEntity) salesActivities: Repository<SalesActivitiesEntity>,
    @InjectRepository(ProjectsEntity) projects: Repository<ProjectsEntity>,
    @InjectRepository(TasksEntity) tasks: Repository<TasksEntity>,
    @InjectRepository(MilestonesEntity) milestones: Repository<MilestonesEntity>,
    @InjectRepository(CommentsEntity) comments: Repository<CommentsEntity>,
    @InjectRepository(MessagesEntity) messages: Repository<MessagesEntity>,
    @InjectRepository(NotificationsEntity) notifications: Repository<NotificationsEntity>,
    @InjectRepository(ActivityEventsEntity) activityEvents: Repository<ActivityEventsEntity>,
    @InjectRepository(TeamsEntity) teams: Repository<TeamsEntity>,
    @InjectRepository(DocumentsEntity) documents: Repository<DocumentsEntity>,
    @InjectRepository(SupportTicketsEntity) supportTickets: Repository<SupportTicketsEntity>,
    @InjectRepository(AutomationsEntity) automations: Repository<AutomationsEntity>,
    @InjectRepository(IntegrationsEntity) integrations: Repository<IntegrationsEntity>
  ) {
    this.repositories = {
      contacts: contacts as unknown as Repository<WorkRecord>,
      companies: companies as unknown as Repository<WorkRecord>,
      leads: leads as unknown as Repository<WorkRecord>,
      deals: deals as unknown as Repository<WorkRecord>,
      pipelines: pipelines as unknown as Repository<WorkRecord>,
      'sales-activities': salesActivities as unknown as Repository<WorkRecord>,
      projects: projects as unknown as Repository<WorkRecord>,
      tasks: tasks as unknown as Repository<WorkRecord>,
      milestones: milestones as unknown as Repository<WorkRecord>,
      comments: comments as unknown as Repository<WorkRecord>,
      messages: messages as unknown as Repository<WorkRecord>,
      notifications: notifications as unknown as Repository<WorkRecord>,
      'activity-events': activityEvents as unknown as Repository<WorkRecord>,
      teams: teams as unknown as Repository<WorkRecord>,
      documents: documents as unknown as Repository<WorkRecord>,
      'support-tickets': supportTickets as unknown as Repository<WorkRecord>,
      automations: automations as unknown as Repository<WorkRecord>,
      integrations: integrations as unknown as Repository<WorkRecord>
    };
  }

  private repository(resource: string): Repository<WorkRecord> {
    if (!WORK_RESOURCES.includes(resource as WorkResource)) throw new NotFoundException('Unknown workspace resource');
    return this.repositories[resource as WorkResource];
  }

  private assertWrite(user: AuthenticatedUser) {
    if (!WRITE_ROLES.has(user.role)) throw new ForbiddenException('Your role cannot modify workspace records');
  }

  private async recordAudit(
    repository: Repository<AuditLogEntity>,
    user: AuthenticatedUser,
    action: string,
    resource: string,
    resourceId: string,
    metadata: Record<string, unknown> = {}
  ) {
    await repository.save(repository.create({
      organizationId: user.organizationId,
      actorId: user.sub,
      action,
      resource,
      resourceId,
      metadata
    }));
  }

  async list(
    resource: string,
    user: AuthenticatedUser,
    query: { search?: string; status?: string; limit?: number; offset?: number }
  ) {
    const repository = this.repository(resource);
    const limit = Math.min(Math.max(Number(query.limit ?? 50) || 50, 1), 100);
    const offset = Math.max(Number(query.offset ?? 0) || 0, 0);
    const qb = repository.createQueryBuilder('record')
      .where('record.organizationId = :organizationId', { organizationId: user.organizationId })
      .andWhere('record.archivedAt IS NULL')
      .orderBy('record.createdAt', 'DESC')
      .take(limit)
      .skip(offset);

    if (query.status) qb.andWhere('record.status = :status', { status: query.status });
    if (query.search?.trim()) {
      qb.andWhere('(record.title ILIKE :search OR record.description ILIKE :search)', {
        search: `%${query.search.trim()}%`
      });
    }
    return qb.getMany();
  }

  async get(resource: string, id: string, user: AuthenticatedUser) {
    const record = await this.repository(resource).findOne({
      where: { id, organizationId: user.organizationId, archivedAt: IsNull() } as FindOptionsWhere<WorkRecord>
    });
    if (!record) throw new NotFoundException('Record not found');
    return record;
  }

  async create(resource: string, user: AuthenticatedUser, body: Record<string, unknown>) {
    this.assertWrite(user);
    if (typeof body?.title !== 'string' || !body.title.trim()) {
      throw new BadRequestException('title is required');
    }
    const repository = this.repository(resource);
    return repository.manager.transaction(async (manager) => {
      const repo = manager.getRepository(repository.target) as Repository<WorkRecord>;
      const record = await repo.save(repo.create({
        organizationId: user.organizationId,
        title: (body.title as string).trim(),
        description: typeof body.description === 'string' ? body.description : null,
        status: typeof body.status === 'string' ? body.status : 'open',
        parentId: typeof body.parentId === 'string' ? body.parentId : null,
        assigneeId: typeof body.assigneeId === 'string' ? body.assigneeId : null,
        dueAt: body.dueAt ? new Date(String(body.dueAt)) : null,
        attributes: body.attributes && typeof body.attributes === 'object' ? body.attributes as Record<string, unknown> : {},
        createdBy: user.sub
      }));
      await this.recordAudit(
        manager.getRepository(AuditLogEntity),
        user,
        'created',
        resource,
        record.id,
        { title: record.title }
      );
      return record;
    });
  }

  async update(resource: string, id: string, user: AuthenticatedUser, body: Record<string, unknown>) {
    this.assertWrite(user);
    const allowed = ['title', 'description', 'status', 'parentId', 'assigneeId', 'dueAt', 'attributes'] as const;
    const fields = Object.keys(body ?? {}).filter((key) => (allowed as readonly string[]).includes(key));
    if (!fields.length) throw new BadRequestException('No editable fields supplied');

    const repository = this.repository(resource);
    return repository.manager.transaction(async (manager) => {
      const repo = manager.getRepository(repository.target) as Repository<WorkRecord>;
      const record = await repo.findOne({
        where: { id, organizationId: user.organizationId, archivedAt: IsNull() } as FindOptionsWhere<WorkRecord>
      });
      if (!record) throw new NotFoundException('Record not found');

      for (const field of fields) {
        const value = body[field];
        if (field === 'dueAt') record.dueAt = value ? new Date(String(value)) : null;
        else if (field === 'title') {
          if (typeof value !== 'string' || !value.trim()) throw new BadRequestException('title cannot be empty');
          record.title = value.trim();
        } else if (field === 'attributes') {
          if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BadRequestException('attributes must be an object');
          record.attributes = value as Record<string, unknown>;
        } else if (field === 'description') record.description = value == null ? null : String(value);
        else if (field === 'status') record.status = String(value);
        else if (field === 'parentId') record.parentId = value == null ? null : String(value);
        else if (field === 'assigneeId') record.assigneeId = value == null ? null : String(value);
      }
      const updated = await repo.save(record);
      await this.recordAudit(manager.getRepository(AuditLogEntity), user, 'updated', resource, id, { fields });
      return updated;
    });
  }

  async archive(resource: string, id: string, user: AuthenticatedUser) {
    this.assertWrite(user);
    const repository = this.repository(resource);
    return repository.manager.transaction(async (manager) => {
      const repo = manager.getRepository(repository.target) as Repository<WorkRecord>;
      const record = await repo.findOne({
        where: { id, organizationId: user.organizationId, archivedAt: IsNull() } as FindOptionsWhere<WorkRecord>
      });
      if (!record) throw new NotFoundException('Record not found');
      record.archivedAt = new Date();
      await repo.save(record);
      await this.recordAudit(manager.getRepository(AuditLogEntity), user, 'archived', resource, id);
      return { id, archived: true };
    });
  }
}
