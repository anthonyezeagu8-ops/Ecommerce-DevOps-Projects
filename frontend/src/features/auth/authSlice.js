import { createSlice } from '@reduxjs/toolkit';

const loadStoredUser = () => {
  try {
    const raw = localStorage.getItem('marketside_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const initialState = {
  user: loadStoredUser(),
  accessToken: localStorage.getItem('marketside_access_token') || null,
  refreshToken: localStorage.getItem('marketside_refresh_token') || null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { user, accessToken, refreshToken } = action.payload;
      state.user = user ?? state.user;
      state.accessToken = accessToken ?? state.accessToken;
      state.refreshToken = refreshToken ?? state.refreshToken;

      if (user) localStorage.setItem('marketside_user', JSON.stringify(user));
      if (accessToken) localStorage.setItem('marketside_access_token', accessToken);
      if (refreshToken) localStorage.setItem('marketside_refresh_token', refreshToken);
    },
    updateUser(state, action) {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('marketside_user', JSON.stringify(state.user));
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      localStorage.removeItem('marketside_user');
      localStorage.removeItem('marketside_access_token');
      localStorage.removeItem('marketside_refresh_token');
    },
  },
});

export const { setCredentials, updateUser, logout } = authSlice.actions;
export default authSlice.reducer;

export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => Boolean(state.auth.accessToken);
export const selectIsAdmin = (state) => state.auth.user?.role === 'admin';
