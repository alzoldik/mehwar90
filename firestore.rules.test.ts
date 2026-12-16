/**
 * Phase 0 Security Rules Test Suite Specification for Mehwar 90.
 * Verifies the "Dirty Dozen" attack payloads against firestore.rules when run
 * with the Firebase Rules Emulator (@firebase/rules-unit-testing).
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; emailVerified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read on user workspace',
    operation: 'get',
    path: '/users/userA',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-user read on another user private workspace',
    operation: 'get',
    path: '/users/userA',
    auth: { uid: 'userB', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified email user attempting write',
    operation: 'create',
    path: '/users/userA',
    auth: { uid: 'userA', emailVerified: false },
    payload: { ownerId: 'userA', name: 'Test' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Identity spoofing ownerId mismatch',
    operation: 'create',
    path: '/users/userA/workTasks/task-1',
    auth: { uid: 'userA', emailVerified: true },
    payload: { ownerId: 'userB', title: 'Spoofed', estimatedMinutes: 30 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow field injection (isAdmin)',
    operation: 'create',
    path: '/users/userA',
    auth: { uid: 'userA', emailVerified: true },
    payload: { ownerId: 'userA', name: 'Test', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Path variable ID poisoning',
    operation: 'create',
    path: '/users/userA/workTasks/invalid$id!@',
    auth: { uid: 'userA', emailVerified: true },
    payload: { ownerId: 'userA', title: 'Task' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Denial-of-wallet string overflow on WorkTask title',
    operation: 'create',
    path: '/users/userA/workTasks/task-overflow',
    auth: { uid: 'userA', emailVerified: true },
    payload: { ownerId: 'userA', title: 'x'.repeat(250), estimatedMinutes: 30 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Forged client createdAt timestamp',
    operation: 'create',
    path: '/users/userA/meetings/meet-1',
    auth: { uid: 'userA', emailVerified: true },
    payload: { ownerId: 'userA', title: 'Sync', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable ownerId mutation on update',
    operation: 'update',
    path: '/users/userA/workTasks/task-1',
    auth: { uid: 'userA', emailVerified: true },
    payload: { ownerId: 'userB' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Terminal state bypass on completed WorkTask',
    operation: 'update',
    path: '/users/userA/workTasks/task-completed',
    auth: { uid: 'userA', emailVerified: true },
    payload: { status: 'active' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value poisoning on actualMinutes update',
    operation: 'update',
    path: '/users/userA/workTasks/task-1',
    auth: { uid: 'userA', emailVerified: true },
    payload: { actualMinutes: 999999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Orphaned subcollection write without parent workspace',
    operation: 'create',
    path: '/users/userNoParent/meetings/meet-1',
    auth: { uid: 'userNoParent', emailVerified: true },
    payload: { ownerId: 'userNoParent', title: 'Orphan Meeting' },
    expected: 'PERMISSION_DENIED',
  },
];
