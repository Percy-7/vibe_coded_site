# Kinfetti Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: `/users/{userId}` holds private PII (`email`). Only the authenticated, verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) may read, create, update, or delete their profile. No blanket `isSignedIn()` reads exist.
2. **Master Gate**: Every document in `/users/{userId}/connections/{connectionId}` and `/users/{userId}/gifts/{giftId}` requires that the parent `/users/{userId}` document exists on creation and belongs to `request.auth.uid`.
3. **Immutable Identity & Timestamps**: `uid`, `ownerId`, and `createdAt` cannot change after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Strict Keys & Bounds**: Every string field enforces `.size()`, every document enforces `hasAll` + `hasOnly` on create and `diff().affectedKeys().hasOnly(...)` on update, and all IDs match `^[a-zA-Z0-9_\-]+$`.
5. **Gift Terminal State Guard**: Once a gift's `status` is `'wrapped'`, client updates cannot revert it to `'draft'`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated profile read**: `GET /users/alice` with `auth = null`.
2. **Cross-user PII read**: `GET /users/alice` with `auth.uid = 'bob'`.
3. **Unverified email write**: `CREATE /users/alice` with `email_verified = false`.
4. **Identity spoofing**: `CREATE /users/alice` with `{ uid: 'bob', ... }`.
5. **Shadow / Ghost field on create**: `CREATE /users/alice` including `{ isAdmin: true }`.
6. **Shadow field on update**: `UPDATE /users/alice` modifying `{ role: 'admin' }`.
7. **ID poisoning**: `CREATE /users/alice/connections/<1500-char-invalid-id>`.
8. **Client-forged timestamp**: `CREATE /users/alice` with `createdAt: 2020-01-01T00:00:00Z`.
9. **Oversized bio note**: `UPDATE /users/alice` with `bioNote` length 500 (> 240).
10. **Orphaned connection**: `CREATE /users/newUser/connections/c1` when `/users/newUser` does not exist.
11. **Value poisoning on gift update**: `UPDATE /users/alice/gifts/g1` setting `title: 12345`.
12. **Terminal state revert**: `UPDATE /users/alice/gifts/g1` changing `status` from `'wrapped'` back to `'draft'`.
