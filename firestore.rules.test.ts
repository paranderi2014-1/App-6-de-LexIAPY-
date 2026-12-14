/**
 * Security Rules Verification Spec (Dirty Dozen Adversarial Suite)
 * Documents expected PERMISSION_DENIED assertions for BLACK & COPPER Firestore Rules.
 */
export interface AdversarialTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; emailVerified: boolean; email: string } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated List',
    operation: 'list',
    path: '/organizations/org_demo_py/tasks',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Create',
    operation: 'create',
    path: '/organizations/org_demo_py/tasks/tsk_evil',
    auth: { uid: 'u1', emailVerified: false, email: 'u1@test.py' },
    payload: { id: 'tsk_evil', organizationId: 'org_demo_py', ownerId: 'u1', titulo: 'Test' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-Tenant Read',
    operation: 'list',
    path: '/organizations/org_a/clients',
    auth: { uid: 'member_of_b', emailVerified: true, email: 'b@test.py' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Cross-Tenant Create',
    operation: 'create',
    path: '/organizations/org_a/tasks/tsk_x',
    auth: { uid: 'member_of_b', emailVerified: true, email: 'b@test.py' },
    payload: { id: 'tsk_x', organizationId: 'org_a', ownerId: 'member_of_b' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Identity Spoofing on ownerId',
    operation: 'create',
    path: '/organizations/org_a/tasks/tsk_spoof',
    auth: { uid: 'u1', emailVerified: true, email: 'u1@test.py' },
    payload: { id: 'tsk_spoof', organizationId: 'org_a', ownerId: 'victim_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Role Escalation in members',
    operation: 'update',
    path: '/organizations/org_a/members/u1',
    auth: { uid: 'u1', emailVerified: true, email: 'u1@test.py' },
    payload: { role: 'Socio Administrador' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Shadow Field Injection',
    operation: 'create',
    path: '/organizations/org_a/tasks/tsk_ghost',
    auth: { uid: 'u1', emailVerified: true, email: 'u1@test.py' },
    payload: { id: 'tsk_ghost', organizationId: 'org_a', ownerId: 'u1', ghostAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'ID Poisoning (>128 chars or invalid chars)',
    operation: 'create',
    path: `/organizations/org_a/tasks/${'a'.repeat(200)}`,
    auth: { uid: 'u1', emailVerified: true, email: 'u1@test.py' },
    payload: { id: 'a'.repeat(200), organizationId: 'org_a', ownerId: 'u1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Value Poisoning (Oversized titulo)',
    operation: 'create',
    path: '/organizations/org_a/tasks/tsk_big',
    auth: { uid: 'u1', emailVerified: true, email: 'u1@test.py' },
    payload: { id: 'tsk_big', organizationId: 'org_a', ownerId: 'u1', titulo: 'x'.repeat(500) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Audit Log Tampering',
    operation: 'delete',
    path: '/organizations/org_a/auditEvents/aud_1',
    auth: { uid: 'u1', emailVerified: true, email: 'u1@test.py' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'PII Leak Across Users',
    operation: 'get',
    path: '/users/user_a/private/profile',
    auth: { uid: 'user_b', emailVerified: true, email: 'b@test.py' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: '/organizations/org_a/tasks/tsk_time',
    auth: { uid: 'u1', emailVerified: true, email: 'u1@test.py' },
    payload: { id: 'tsk_time', organizationId: 'org_a', ownerId: 'u1', createdAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
];
