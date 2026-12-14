# Security Specification — BLACK & COPPER Legal OS Elite

## 1. Data Invariants
1. Every organization subcollection document MUST live under `/organizations/{orgId}/...` and belong strictly to `orgId`.
2. A user can read or write inside `/organizations/{orgId}/...` ONLY if they are authenticated, email-verified, and possess a membership document at `/organizations/{orgId}/members/$(request.auth.uid)` (or are bootstrapped admin `capv042020@gmail.com` with `email_verified == true`).
3. Users with roles `Auditor` or `Cliente Externo` cannot create, update, or delete operational tenant records.
4. User PII (`email`, `phone`) is strictly isolated under `/users/{userId}/private/{docId}` readable/writable only by `request.auth.uid == userId`.
5. Every `ownerId` / `uid` field must match `request.auth.uid` on creation and remain immutable on update.
6. All timestamps (`createdAt`, `updatedAt`) must equal `request.time` on create/update.
7. `auditEvents` are append-only (`allow update, delete: if false`).
8. All document IDs (`orgId`, `docId`, `userId`, `memberId`) must match `^[a-zA-Z0-9_\\-]+$` and `<= 128` chars.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Read `/organizations/org_1/tasks` with `auth == null`.
2. **Unverified Email Write**: Create task with `auth.token.email_verified == false`.
3. **Cross-Tenant Read**: User B (member of `org_b`) attempts `get`/`list` on `/organizations/org_a/clients`.
4. **Cross-Tenant Create**: User B attempts to create a task in `/organizations/org_a/tasks` with `organizationId: "org_a"`.
5. **Identity Spoofing**: User A creates a task with `ownerId: "user_victim"`.
6. **Privilege Escalation (Role Self-Assignment)**: Non-owner member attempts to update `/organizations/org_a/members/{uid}` to `role: "Socio Administrador"`.
7. **Shadow Field / Ghost Key Injection**: Create a Task including an undeclared key `isAdminOverride: true`.
8. **ID Poisoning**: Create a doc with a 500-character ID containing `/` or spaces (`"../../../evil"`).
9. **Value Poisoning (Oversized String)**: Create a Task with `titulo` exceeding 240 chars or `descripcion` exceeding 2000 chars.
10. **Audit Log Tampering**: Member attempts `update` or `delete` on `/organizations/org_a/auditEvents/{id}`.
11. **PII Leak Attempt**: User B attempts `get` on `/users/user_a/private/profile`.
12. **Client Timestamp Forgery**: Create or update a document with `createdAt` or `updatedAt` set to a past client date instead of `request.time`.
