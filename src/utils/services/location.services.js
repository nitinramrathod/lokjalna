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
