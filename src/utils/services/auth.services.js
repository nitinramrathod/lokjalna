import axios from "axios";
import { BASE_URL_V1 } from "./dashboard.services";
import {
  clearToken,
  clearUser,
  getToken,
  saveToken,
  saveUser,
} from "../helper/localStorage";

const api = axios.create({
  baseURL: BASE_URL_V1,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const persistSession = (data) => {
  if (data?.token) saveToken(data.token);
  if (data?.user) saveUser(data.user);
};

export const loginUser = async (payload) => {
  const res = await api.post("/auth/login", payload);
  persistSession(res.data);
  return res.data;
};

export const signupUser = async (payload) => {
  const res = await api.post("/auth/signup", payload);
  persistSession(res.data);
  return res.data;
};

export const googleLogin = async (idToken) => {
  const res = await api.post("/auth/google", { idToken });
  persistSession(res.data);
  return res.data;
};

export const sendOtp = async (email, purpose = "login") => {
  const res = await api.post("/auth/otp/send", { email, purpose });
  return res.data;
};

export const verifyOtp = async ({ email, otp, purpose = "login", name }) => {
  const res = await api.post("/auth/otp/verify", { email, otp, purpose, name });
  persistSession(res.data);
  return res.data;
};

export const forgotPassword = async (email) => {
  const res = await api.post("/auth/forgot-password", { email });
  return res.data;
};

export const resetPassword = async (payload) => {
  const res = await api.post("/auth/reset-password", payload);
  return res.data;
};

export const fetchCurrentUser = async () => {
  const res = await api.get("/auth/me");
  if (res.data?.user) saveUser(res.data.user);
  return res.data.user;
};

export const logoutUser = async () => {
  try {
    await api.post("/auth/logout");
  } catch {
    // Clear local session regardless
  }
  clearToken();
  clearUser();
};

export const getRoleRedirectPath = (role) => {
  if (["admin", "editor", "writer", "publisher"].includes(role)) {
    return "/dashboard";
  }
  return "/profile";
};

export default api;
