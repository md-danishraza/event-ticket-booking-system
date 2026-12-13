import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { decodeJwtUser, type AuthUser } from './types';

const TOKEN_KEY = 'pulsetix_token';
const EMAIL_KEY = 'pulsetix_email';

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
}

function loadInitialAuthState(): AuthState {
  if (typeof window === 'undefined') {
    return { token: null, user: null };
  }
  const token = window.localStorage.getItem(TOKEN_KEY);
  const email = window.localStorage.getItem(EMAIL_KEY) ?? undefined;
  if (!token) {
    return { token: null, user: null };
  }
  const user = decodeJwtUser(token, email);
  if (!user) {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(EMAIL_KEY);
    return { token: null, user: null };
  }
  return { token, user };
}

const initialState: AuthState = loadInitialAuthState();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{ token: string; email?: string }>,
    ) {
      const { token, email } = action.payload;
      const user = decodeJwtUser(token, email);
      state.token = user ? token : null;
      state.user = user;

      if (typeof window !== 'undefined') {
        if (user) {
          window.localStorage.setItem(TOKEN_KEY, token);
          if (email) {
            window.localStorage.setItem(EMAIL_KEY, email);
          }
        } else {
          window.localStorage.removeItem(TOKEN_KEY);
          window.localStorage.removeItem(EMAIL_KEY);
        }
      }
    },
    logout(state) {
      state.token = null;
      state.user = null;
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(TOKEN_KEY);
        window.localStorage.removeItem(EMAIL_KEY);
      }
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export const authReducer = authSlice.reducer;
