# Security Summary

**Reviewed Files**: `server.js`, `api/inquiries.js`, `api/health.js`, `lib/security.js`, `lib/supabase-backend.js`, `src/config/env.ts`, `src/lib/supabase.ts`, `src/db/index.ts`, `src/db/schema.ts`, `src/db/migrate.ts`, `src/db/seed.ts`, `src/storage/index.ts`, `src/storage/supabase-provider.ts`, `src/storage/database-provider.ts`, `drizzle/0000_initial.sql`, `drizzle/0001_supabase_rls.sql`, `scripts/live-supabase-sync.ts`, `vite.config.ts`, `vercel.json`, `.env.example`, `package.json`

**Issues Resolved**: 2

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Granular Role Permission Check | `lib/supabase-backend.js`, `server.js`, `api/inquiries.js` | 366 | `authorizeAdminRequest` verified active membership in `admin_profiles` and role slug, but did not check table-level permissions (`leads.read`) on `GET /api/inquiries`. | Medium | Fixed | Added `roleHasPermission()` checking `admin_role_permissions` / `admin_permissions` and enforced `requiredPermission: 'leads.read'` on `GET /api/inquiries`. |
| Proxy Rate-Limit IP Header | `api/inquiries.js` | 15 | Client IP extraction read raw `x-forwarded-for` first, which can be spoofed outside trusted proxies to reset request rate limits. | Low | Fixed | Switched to `x-vercel-forwarded-for` / `x-real-ip` with socket fallback. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Service-Role & Secret Isolation | `src/config/env.ts`, `vite.config.ts`, `dist/` | `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_URL`, and `SESSION_SECRET` load exclusively in server-side `process.env`; verified zero credential leakage in built frontend bundles (`dist/`, `assets/`) or API outputs. |
| Strict `verify-full` Database TLS | `src/db/index.ts`, `lib/supabase-backend.js`, `certs/prod-ca-2021.crt` | Validates live Supabase PostgreSQL connections against `Supabase Root 2021 CA` with `rejectUnauthorized: true` and `tls.checkServerIdentity`; insecure `no-verify`/`disable` overrides on remote hosts are rejected. |
| Database Row Level Security | `drizzle/0001_supabase_rls.sql` | Enabled across all 24 `public` tables (`46` policies, `0` unrestricted `USING (true)` rules); verified live via `SUPABASE_ANON_KEY` PostgREST queries and transaction-isolated PostgreSQL role checks. |
| Public Endpoint & Static Asset Guards | `server.js`, `lib/security.js`, `api/health.js` | `isPublicAssetPath` allowlists only public HTML pages and frontend assets (`404` for `/server.js`, `/.env.example`, `/certs/prod-ca-2021.crt`, `/drizzle/*`, `/data/*`, `/scripts/*`); `GET /api/inquiries` fails closed (`401`). |
| Input Validation & Notification URL Safety | `lib/security.js`, `server.js`, `api/inquiries.js` | Enforces 64 KB body limit, plain-object validation, control-character stripping, rate limiting (`15` per 10m), and HTTPS + DNS public-IP checks on outbound webhook URLs. |

---

## PoC Verification

### 1. Granular Role Permission Check on `GET /api/inquiries`

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Permission Check on Protected Endpoint |
| Impact | Medium |
| Affected File | `lib/supabase-backend.js:366`, `server.js:196`, `api/inquiries.js:121` |
| Test Scenario | A signed-in `editor` account (`projects.write`, `blog.write`) attempting to call `GET /api/inquiries` vs. unauthenticated caller |

#### How It Was Fixed
Updated `authorizeAdminRequest()` to resolve assigned permissions from `admin_role_permissions` and reject any role missing `leads.read` with HTTP `403`, while unauthenticated or invalid tokens continue returning HTTP `401`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request reaches `GET /api/inquiries` in `server.js:196` / `api/inquiries.js:121` | Calls `authorizeAdminRequest(req.headers, { requiredPermission: 'leads.read' })` |
| 2 | Unauthenticated or malformed Bearer token checked at `lib/supabase-backend.js:383-391` | Rejected with `401 Unauthorized` |
| 3 | Non-`super_admin` active admin permissions queried and checked via `roleHasPermission()` | `editor` blocked with `403 Forbidden`; `sales` / `admin` / `super_admin` permitted |

#### Conclusion
**Fix Verified** - Only roles explicitly granted `leads.read` (or `super_admin`) can pass `GET /api/inquiries` authorization.

### 2. Proxy Rate-Limit IP Extraction in Serverless Handler

#### Summary
| Field | Value |
|---|---|
| Issue Type | Spoofable Rate-Limit Client Identifier |
| Impact | Low |
| Affected File | `api/inquiries.js:15` |
| Test Scenario | Sending forged `x-forwarded-for: 1.2.3.4` header on `POST /api/inquiries` |

#### How It Was Fixed
Changed `getClientIp()` to read platform-injected `x-vercel-forwarded-for` / `x-real-ip` headers or fall back to `req.socket.remoteAddress`, ignoring client-modifiable `x-forwarded-for`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `POST /api/inquiries` invokes `inquiryRateLimit(getClientIp(req))` | Enters `getClientIp(req)` |
| 2 | `getClientIp(req)` ignores spoofed `x-forwarded-for` | Uses trusted proxy IP or socket address |
| 3 | Exceeding 15 requests in 10 minutes triggers limiter | Returns `429` with `Retry-After` |

#### Conclusion
**Fix Verified** - Rate-limiting key selection no longer trusts unverified `x-forwarded-for` client headers.
