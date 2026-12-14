import api from "./auth.services";
import { BASE_URL_V1 } from "./dashboard.services";

export const getPublishedFaqs = async (params = {}) => {
  const url = new URL(`${BASE_URL_V1}/faqs`);
  Object.entries(params).forEach(([k, v]) => {
    if (v) url.searchParams.append(k, v);
  });
  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) return { data: [] };
  return res.json();
};

export const adminGetFaqs = async (params = {}) => {
  const res = await api.get("/faqs/admin", { params });
  return res.data;
};

export const createFaq = async (payload) => {
  const res = await api.post("/faqs", payload);
  return res.data;
};

export const updateFaq = async (id, payload) => {
  const res = await api.put(`/faqs/${id}`, payload);
  return res.data;
};

export const deleteFaq = async (id) => {
  const res = await api.delete(`/faqs/${id}`);
  return res.data;
};
