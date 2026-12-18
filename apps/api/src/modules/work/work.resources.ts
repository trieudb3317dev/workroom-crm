export const WORK_RESOURCES = [
  'contacts','companies','leads','deals','pipelines','sales-activities',
  'projects','tasks','milestones','comments','messages','notifications','activity-events'
] as const;

export type WorkResource = typeof WORK_RESOURCES[number];

export const RESOURCE_TABLES: Record<WorkResource, string> = {
  contacts: 'contacts',
  companies: 'companies',
  leads: 'leads',
  deals: 'deals',
  pipelines: 'pipelines',
  'sales-activities': 'sales_activities',
  projects: 'projects',
  tasks: 'tasks',
  milestones: 'milestones',
  comments: 'comments',
  messages: 'messages',
  notifications: 'notifications',
  'activity-events': 'activity_events'
};
