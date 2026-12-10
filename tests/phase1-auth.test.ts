import assert from 'node:assert/strict';
import { after, beforeEach, describe, it } from 'node:test';
import {
  parseCookies,
  verifyCsrf,
  roleHasPermission,
  setAuthCookies,
  clearAuthCookies
} from '../lib/supabase-backend.js';
import { closeDb } from '../src/db/index.ts';

describe('Phase 1 Authentication & RBAC Foundation', () => {
  beforeEach(async () => {
    await closeDb();
    process.env['PGLITE_DATA_DIR'] = 'memory://';
  });

  after(async () => {
    await closeDb();
  });

  it('parses cookies correctly from cookie header', () => {
    const header = 'novaweb_session=eyJhbGciOi; novaweb_csrf=abc123xyz; other=test';
    const parsed = parseCookies(header);
    assert.equal(parsed['novaweb_session'], 'eyJhbGciOi');
    assert.equal(parsed['novaweb_csrf'], 'abc123xyz');
    assert.equal(parsed['other'], 'test');
    assert.deepEqual(parseCookies(''), {});
  });

  it('validates CSRF tokens on mutating requests', () => {
    const reqGet = { method: 'GET', headers: {} };
    assert.equal(verifyCsrf(reqGet), true);

    const reqPostMissing = { method: 'POST', headers: { cookie: 'novaweb_csrf=token123' } };
    assert.equal(verifyCsrf(reqPostMissing), false);

    const reqPostValid = {
      method: 'POST',
      headers: {
        cookie: 'novaweb_csrf=token123',
        'x-csrf-token': 'token123'
      }
    };
    assert.equal(verifyCsrf(reqPostValid), true);
  });

  it('sets and clears secure HttpOnly auth cookies correctly', () => {
    const headers = {};
    const mockRes = {
      setHeader(name: string, val: string | string[]) {
        (headers as Record<string, unknown>)[name] = val;
      }
    };

    setAuthCookies(mockRes, 'session_jwt_abc', 'csrf_token_xyz');
    const setCookie = (headers as Record<string, unknown>)['Set-Cookie'] as string[];
    assert.ok(Array.isArray(setCookie));
    assert.match(setCookie[0], /novaweb_session=session_jwt_abc/);
    assert.match(setCookie[0], /HttpOnly/i);
    assert.match(setCookie[1], /novaweb_csrf=csrf_token_xyz/);

    clearAuthCookies(mockRes);
    const clearCookie = (headers as Record<string, unknown>)['Set-Cookie'] as string[];
    assert.match(clearCookie[0], /max-age=0/i);
  });

  it('enforces granular RBAC permissions across all roles', () => {
    const perms = ['projects.write', 'blog.write', 'leads.read'];

    assert.equal(roleHasPermission('super_admin', [], 'admin.manage'), true);
    assert.equal(roleHasPermission('admin', perms, 'projects.write'), true);
    assert.equal(roleHasPermission('editor', ['projects.write'], 'leads.read'), false);
    assert.equal(roleHasPermission('sales', ['leads.read', 'leads.write'], 'leads.read'), true);
    assert.equal(roleHasPermission('sales', ['leads.read'], 'blog.write'), false);
  });
});
