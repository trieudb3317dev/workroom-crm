export interface AuthenticatedUser {
  sub: string;
  email: string;
  organizationId: string;
  role: 'owner' | 'admin' | 'manager' | 'member' | 'guest';
}
