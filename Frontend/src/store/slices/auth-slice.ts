import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthUser } from '@/types/discordx';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  hydrated: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  hydrated: false,
};

const STORAGE_KEY = 'discordx_auth';

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{ user: AuthUser; accessToken: string; refreshToken: string }>,
    ) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.isAuthenticated = true;
      state.hydrated = true;
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(action.payload));
      }
    },
    hydrateAuth(state) {
      if (typeof window !== 'undefined') {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as {
              user: AuthUser;
              accessToken: string;
              refreshToken: string;
            };
            if (parsed?.accessToken && parsed?.user) {
              state.user = parsed.user;
              state.accessToken = parsed.accessToken;
              state.refreshToken = parsed.refreshToken;
              state.isAuthenticated = true;
            }
          }
        } catch {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
      state.hydrated = true;
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.hydrated = true;
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
    },
  },
});

export const { setCredentials, hydrateAuth, logout } = authSlice.actions;
export default authSlice.reducer;
