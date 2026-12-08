# Security Specification & Threat Model

## 1. Data Invariants
1. **PII Isolation**: Client contact details (`name`, `contactInfo`, `message`) inside `/inquiries/{inquiryId}` MUST NEVER be readable (`get` or `list`) by anonymous users or non-admin signed-in users. Only verified studio admins (`isAdmin()`) may read, list, update, or delete inquiries.
2. **Public Brief Submission Only**: Unauthenticated visitors on the landing page may `create` a document in `/inquiries/{inquiryId}` ONLY when `status == 'new'`, `adminNote == ''` (or omitted), `createdAt == request.time`, `updatedAt == request.time`, and every field matches strict type and length limits.
3. **Immutable Brief History**: Once submitted, `name`, `contactInfo`, `packageName`, `message`, `lang`, `source`, and `createdAt` cannot be forged or overwritten during updates; admins may only mutate `status`, `adminNote`, and `updatedAt == request.time`.
4. **Verified Admin Identity**: Bootstrapped admin access requires both `request.auth.token.email == 'bouazzasalah120120@gmail.com'` AND `request.auth.token.email_verified == true`, or an explicit verified admin document in `/admins/{uid}`. Unverified tokens are always rejected.
5. **Document ID Poisoning Protection**: All single-document operations (`get`, `create`, `update`, `delete`) require `isValidId(id)` (`<= 128` chars matching `^[a-zA-Z0-9_\-]+$`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated PII Read**: Anonymous `get` or `list` on `/inquiries` -> `PERMISSION_DENIED`.
2. **Signed-in Non-Admin PII Read**: Authenticated non-admin Gmail user calls `get` or `list` on `/inquiries` -> `PERMISSION_DENIED`.
3. **Spoofed Unverified Admin Email**: Auth token has `email: 'bouazzasalah120120@gmail.com'` with `email_verified: false` -> `PERMISSION_DENIED`.
4. **Shadow / Ghost Field Injection**: Public `create` on `/inquiries/{id}` adds `isAdmin: true` or `priority: 999` -> `PERMISSION_DENIED` (`hasOnly` check).
5. **Pre-Completed Status Spoof**: Public `create` on `/inquiries/{id}` sets `status: 'completed'` instead of `'new'` -> `PERMISSION_DENIED`.
6. **Admin Note Injection on Create**: Public `create` sets `adminNote: 'Approved free site'` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery on Create**: Client passes backdated `createdAt` or `updatedAt` instead of `request.time` -> `PERMISSION_DENIED`.
8. **Oversized String Exhaustion (DoW)**: Public `create` sends 5,000-character `message` or 500-character `name` -> `PERMISSION_DENIED`.
9. **Document ID Poisoning**: Client attempts `create` at `/inquiries/${'a'.repeat(300)}` -> `PERMISSION_DENIED`.
10. **Self-Assigned Admin Escalation**: Signed-in non-admin writes `/admins/{uid}` with `role: 'admin'` -> `PERMISSION_DENIED`.
11. **Admin Immutable Field Tampering**: Admin attempts `update` modifying inquiry `message` or `createdAt` -> `PERMISSION_DENIED` (`affectedKeys().hasOnly(['status', 'adminNote', 'updatedAt'])`).
12. **Self-Lockout Admin Deletion**: Admin attempts to `delete` their own `/admins/{uid}` document -> `PERMISSION_DENIED`.
