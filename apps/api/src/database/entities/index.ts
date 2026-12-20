import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('contacts')
export class ContactsEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('companies')
export class CompaniesEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('leads')
export class LeadsEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('deals')
export class DealsEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('pipelines')
export class PipelinesEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('sales_activities')
export class SalesActivitiesEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('projects')
export class ProjectsEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('tasks')
export class TasksEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('milestones')
export class MilestonesEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('comments')
export class CommentsEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('messages')
export class MessagesEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('notifications')
export class NotificationsEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('activity_events')
export class ActivityEventsEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('teams')
export class TeamsEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('documents')
export class DocumentsEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('support_tickets')
export class SupportTicketsEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('automations')
export class AutomationsEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('integrations')
export class IntegrationsEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 240 }) title!: string;
  @Column({ type: 'text', nullable: true }) description!: string;
  @Column({ type: 'varchar', length: 40, default: 'open' }) status!: string;
  @Column({ name: 'parent_id', type: 'uuid', nullable: true }) parentId!: string;
  @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId!: string;
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true }) dueAt!: Date;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) attributes!: Record<string, unknown>;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true }) archivedAt!: Date;
}

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ type: 'varchar', length: 320, unique: true }) email!: string;
  @Column({ name: 'password_hash', type: 'varchar', length: 255 }) passwordHash!: string;
  @Column({ name: 'full_name', type: 'varchar', length: 160 }) fullName!: string;
  @Column({ name: 'avatar_url', type: 'text', nullable: true }) avatarUrl?: string;
  @Column({ name: 'is_active', type: 'boolean', default: true }) isActive!: boolean;
  @Column({ name: 'email_verified_at', type: 'timestamptz', nullable: true }) emailVerifiedAt!: Date;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
}

@Entity('organizations')
export class OrganizationEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ type: 'varchar', length: 180 }) name!: string;
  @Column({ type: 'varchar', length: 200, unique: true }) slug!: string;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
}

@Entity('organization_memberships')
export class OrganizationMembershipEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ name: 'user_id', type: 'uuid' }) userId!: string;
  @Column({ type: 'varchar', length: 24 }) role!: string;
  @Column({ type: 'varchar', length: 24, default: 'active' }) status!: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
}

@Entity('refresh_sessions')
export class RefreshSessionEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'user_id', type: 'uuid' }) userId!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ name: 'token_hash', type: 'varchar', length: 128, unique: true }) tokenHash!: string;
  @Column({ name: 'expires_at', type: 'timestamptz' }) expiresAt!: Date;
  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true }) revokedAt!: Date;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
}

@Entity('organization_invitations')
export class OrganizationInvitationEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ type: 'varchar', length: 320 }) email!: string;
  @Column({ type: 'varchar', length: 24 }) role!: string;
  @Column({ name: 'token_hash', type: 'varchar', length: 128, unique: true }) tokenHash!: string;
  @Column({ name: 'invited_by', type: 'uuid' }) invitedBy!: string;
  @Column({ name: 'expires_at', type: 'timestamptz' }) expiresAt!: Date;
  @Column({ name: 'accepted_at', type: 'timestamptz', nullable: true }) acceptedAt!: Date;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
}

@Entity('audit_logs')
export class AuditLogEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'organization_id', type: 'uuid' }) organizationId!: string;
  @Column({ name: 'actor_id', type: 'uuid', nullable: true }) actorId!: string;
  @Column({ type: 'varchar', length: 80 }) action!: string;
  @Column({ type: 'varchar', length: 80 }) resource!: string;
  @Column({ name: 'resource_id', type: 'uuid', nullable: true }) resourceId!: string;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) metadata!: Record<string, unknown>;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
}
