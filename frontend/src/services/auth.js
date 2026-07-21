import { authAPI } from './api';

const TOKEN_KEY = 'authToken';
const USER_KEY  = 'authUser';

export const saveAuth = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const getToken  = () => localStorage.getItem(TOKEN_KEY);
export const getUser   = () => { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } };
export const isAuthed  = () => Boolean(getToken());

export const getUserRole = () => {
  const user = getUser();
  return user ? user.role || 'CUSTOMER' : 'CUSTOMER';
};

export const isAdmin = () => getUserRole() === 'ADMIN';
export const isAgent = () => getUserRole() === 'AGENT' || getUserRole() === 'ADMIN';

export async function loginUser(credentials) {
  const { data } = await authAPI.login(credentials);
  if (data.requireOtp) {
    return data;
  }
  const token = data.accessToken || data.token;
  if (token) {
    saveAuth(token, data.user || { email: credentials.email });
  }
  return data;
}

export async function verifyOtpUser(params) {
  const { data } = await authAPI.verifyOtp(params);
  const token = data.accessToken || data.token;
  if (token) {
    saveAuth(token, data.user);
  }
  return data;
}

export async function resendOtpCode(email) {
  const { data } = await authAPI.resendOtp({ email });
  return data;
}

export async function googleLoginUser(credential) {
  const { data } = await authAPI.googleLogin({ credential });
  const token = data.accessToken || data.token;
  saveAuth(token, data.user);
  return data;
}

export async function signupUser(userData) {
  const { data } = await authAPI.signup(userData);
  // Auto-login after signup if token is returned
  if (data.accessToken || data.token) {
    const token = data.accessToken || data.token;
    saveAuth(token, data.user || { email: userData.email });
  }
  return data;
}

export async function logoutUser() {
  clearAuth();
}
