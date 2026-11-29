/**
 * Phase 0 Test Runner Specification for NOVA PRODUCTS Firestore Security Rules
 * Verifies that all 12 Dirty Dozen adversarial payloads are rejected with PERMISSION_DENIED.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Product Creation',
    collection: 'products/prod-1',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'sudipnewbuz2511@gmail.com', email_verified: true },
    payload: { authorId: 'spoofed-uid-999', title: 'Spoofed Product' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Admin Spoof',
    collection: 'products/prod-1',
    operation: 'create',
    auth: { uid: 'attacker-1', email: 'sudipnewbuz2511@gmail.com', email_verified: false },
    payload: { authorId: 'attacker-1', title: 'Malicious Product' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection',
    collection: 'products/prod-1',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'sudipnewbuz2511@gmail.com', email_verified: true },
    payload: { authorId: 'admin-1', title: 'Valid Title', isVerifiedGhostField: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Slug Pattern Poisoning',
    collection: 'products/prod-1',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'sudipnewbuz2511@gmail.com', email_verified: true },
    payload: { slug: 'INVALID SLUG ../admin' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'JavaScript URI Checkout Injection',
    collection: 'products/prod-1',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'sudipnewbuz2511@gmail.com', email_verified: true },
    payload: { checkoutUrl: 'javascript:alert(1)' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unbounded Array Exhaustion',
    collection: 'products/prod-1',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'sudipnewbuz2511@gmail.com', email_verified: true },
    payload: { features: new Array(15).fill('feature') },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Immortal Field Mutation on Update',
    collection: 'products/prod-1',
    operation: 'update',
    auth: { uid: 'admin-1', email: 'sudipnewbuz2511@gmail.com', email_verified: true },
    payload: { authorId: 'different-author-id' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client Timestamp Forgery on Inquiry',
    collection: 'inquiries/inq-1',
    operation: 'create',
    auth: null,
    payload: {
      name: 'Customer',
      email: 'customer@example.com',
      subject: 'Question',
      message: 'Hello there!',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'PII Blanket Read on Inquiries by Non-Admin',
    collection: 'inquiries/inq-1',
    operation: 'get',
    auth: { uid: 'regular-user-1', email: 'user@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Unpublished Draft Scraping by Visitor',
    collection: 'products/draft-prod-1',
    operation: 'get',
    auth: null,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Self-Assigned Admin Privilege Escalation',
    collection: 'admins/regular-user-1',
    operation: 'create',
    auth: { uid: 'regular-user-1', email: 'user@example.com', email_verified: true },
    payload: { role: 'admin' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Value Poisoning on Partial Update',
    collection: 'products/prod-1',
    operation: 'update',
    auth: { uid: 'admin-1', email: 'sudipnewbuz2511@gmail.com', email_verified: true },
    payload: { price: -50 },
    expectedResult: 'PERMISSION_DENIED',
  },
];
