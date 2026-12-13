import { describe, expect, it } from 'vitest';
import { createTestJwt } from '@/test/utils';
import { authReducer, logout, setCredentials } from './auth.slice';
import { decodeJwtUser } from './types';

describe('decodeJwtUser', () => {
  it('decodes valid USER and ADMIN tokens', () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const token = createTestJwt({ sub: 'user-1', role: 'ADMIN', exp: futureExp });

    expect(decodeJwtUser(token, 'admin@example.com')).toEqual({
      id: 'user-1',
      role: 'ADMIN',
      email: 'admin@example.com',
    });
  });

  it('returns null for malformed tokens or invalid roles', () => {
    expect(decodeJwtUser('not-a-jwt')).toBeNull();
    expect(decodeJwtUser('a.!!!invalid-base64!!!.c')).toBeNull();

    const missingSub = createTestJwt({ role: 'USER' });
    expect(decodeJwtUser(missingSub)).toBeNull();

    const badRole = createTestJwt({ sub: 'user-1', role: 'SUPERADMIN' });
    expect(decodeJwtUser(badRole)).toBeNull();
  });

  it('returns null for expired tokens', () => {
    const pastExp = Math.floor(Date.now() / 1000) - 60;
    const expired = createTestJwt({ sub: 'user-1', role: 'USER', exp: pastExp });

    expect(decodeJwtUser(expired)).toBeNull();
  });
});

describe('authSlice', () => {
  it('stores credentials in state and localStorage on setCredentials', () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const token = createTestJwt({ sub: 'u1', role: 'USER', exp: futureExp });

    const next = authReducer(
      { token: null, user: null },
      setCredentials({ token, email: 'danish@example.com' }),
    );

    expect(next.token).toBe(token);
    expect(next.user).toEqual({
      id: 'u1',
      role: 'USER',
      email: 'danish@example.com',
    });
    expect(window.localStorage.getItem('pulsetix_token')).toBe(token);
    expect(window.localStorage.getItem('pulsetix_email')).toBe(
      'danish@example.com',
    );
  });

  it('rejects expired/invalid tokens in setCredentials and clears localStorage on logout', () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const validToken = createTestJwt({ sub: 'u1', role: 'USER', exp: futureExp });
    const loggedIn = authReducer(
      { token: null, user: null },
      setCredentials({ token: validToken, email: 'u@example.com' }),
    );

    const loggedOut = authReducer(loggedIn, logout());
    expect(loggedOut).toEqual({ token: null, user: null });
    expect(window.localStorage.getItem('pulsetix_token')).toBeNull();
    expect(window.localStorage.getItem('pulsetix_email')).toBeNull();

    const invalidResult = authReducer(
      loggedIn,
      setCredentials({ token: 'bad-token', email: 'u@example.com' }),
    );
    expect(invalidResult).toEqual({ token: null, user: null });
  });
});
