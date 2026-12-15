import api from "./auth.services";
import { BASE_URL_V1 } from "./dashboard.services";

export const getStates = async (search = "") => {
  const url = new URL(`${BASE_URL_V1}/locations/states`);
  if (search) url.searchParams.append("search", search);
  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) return [];
  const json = await res.json();
  return json.data || [];
};

export const getDistricts = async (stateId = "", search = "") => {
  const url = new URL(`${BASE_URL_V1}/locations/districts`);
  if (stateId) url.searchParams.append("stateId", stateId);
  if (search) url.searchParams.append("search", search);
  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) return [];
  const json = await res.json();
  return json.data || [];
};

export const getSubDistricts = async (districtId = "", stateId = "", search = "") => {
  const url = new URL(`${BASE_URL_V1}/locations/sub-districts`);
  if (districtId) url.searchParams.append("districtId", districtId);
  if (stateId) url.searchParams.append("stateId", stateId);
  if (search) url.searchParams.append("search", search);
  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) return [];
  const json = await res.json();
  return json.data || [];
};

export const fetchStatesPage = async (params = {}) => {
  const res = await api.get("/locations/states", { params });
  return res.data;
};

export const fetchDistrictsPage = async (params = {}) => {
  const res = await api.get("/locations/districts", { params });
  return res.data;
};

export const fetchSubDistrictsPage = async (params = {}) => {
  const res = await api.get("/locations/sub-districts", { params });
  return res.data;
};

export const createState = async (payload) => {
  const res = await api.post("/locations/states", payload);
  return res.data;
};

export const createDistrict = async (payload) => {
  const res = await api.post("/locations/districts", payload);
  return res.data;
};

export const createSubDistrict = async (payload) => {
  const res = await api.post("/locations/sub-districts", payload);
  return res.data;
};

export const getNewsArea = async () => {
  const res = await fetch(`${BASE_URL_V1}/locations/news-area`, { cache: "no-store" });
  if (!res.ok) return { state: null, districts: [] };
  const json = await res.json();
  return json.data || { state: null, districts: [] };
};

export const updateNewsArea = async (payload) => {
  const res = await api.put("/locations/news-area", payload);
  return res.data;
};

export const deleteState = async (id) => {
  const res = await api.delete(`/locations/states/${id}`);
  return res.data;
};

export const deleteDistrict = async (id) => {
  const res = await api.delete(`/locations/districts/${id}`);
  return res.data;
};

export const deleteSubDistrict = async (id) => {
  const res = await api.delete(`/locations/sub-districts/${id}`);
  return res.data;
};
