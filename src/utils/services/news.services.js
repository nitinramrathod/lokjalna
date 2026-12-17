import axios from "axios";
import { getToken } from "../helper/localStorage";
import { BASE_URL_V1 } from "./dashboard.services";

async function getNews(params = {}, options = {}) {
  const url = new URL(`${BASE_URL_V1}/news`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.append(key, value);
    }
  });

  const fetchInit = {
    method: "GET",
  };
  if (options.next) {
    fetchInit.next = options.next;
  } else {
    fetchInit.cache = options.cache || "no-store";
  }

  const response = await fetch(url.toString(), fetchInit);

  if (!response.ok) {
    throw new Error(`Failed to fetch data: ${response.statusText}`);
  }

  return response.json();
}

async function adminGetNews(params = {}) {
  const token = getToken();

  return axios({
    method: "GET",
    url: `${BASE_URL_V1}/admin/news`,
    params,
    withCredentials: true,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

async function adminGetArticles(params = {}) {
  const token = getToken();

  return axios({
    method: "GET",
    url: `${BASE_URL_V1}/admin/news`,
    params: { type: "article", ...params },
    withCredentials: true,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

async function getSingleNews(slug, serverToken = null) {
  const token = serverToken || (typeof window !== "undefined" ? getToken() : null);
  const response = await fetch(`${BASE_URL_V1}/news/${slug}`, {
    method: "GET",
    cache: "no-store",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch data: ${response.statusText}`);
  }

  return response.json();
}

async function postNews(data) {
  const token = getToken();

  return axios({
    method: "POST",
    url: `${BASE_URL_V1}/admin/news`,
    data,
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${token}`,
    },
  });
}

async function updateNews(data, id) {
  const token = getToken();

  return axios({
    method: "PUT",
    url: `${BASE_URL_V1}/admin/news/${id}`,
    data,
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${token}`,
    },
  });
}

async function deleteNews(id) {
  const token = getToken();
  const response = await fetch(`${BASE_URL_V1}/admin/news/${id}`, {
    method: "DELETE",
    credentials: "include",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to delete news: ${response.statusText}`);
  }

  return response.json();
}

async function getRelatedNews(id, limit = 6) {
  try {
    const response = await fetch(`${BASE_URL_V1}/news/${id}/related?limit=${limit}`, {
      method: "GET",
      cache: "no-store",
    });
    if (!response.ok) return { data: [] };
    return response.json();
  } catch {
    return { data: [] };
  }
}

async function trackNewsView(id) {
  try {
    await fetch(`${BASE_URL_V1}/news/${id}/view`, { method: "POST" });
  } catch {
    // Non-blocking analytics call
  }
}

async function toggleNewsFlags(id, data) {
  const token = getToken();
  return axios({
    method: "PATCH",
    url: `${BASE_URL_V1}/admin/news/${id}/flags`,
    data,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

async function getNewsByDistricts(districtIds = [], perDistrict = 3) {
  if (!Array.isArray(districtIds) || districtIds.length === 0) {
    return { groups: [], items: [] };
  }
  const url = new URL(`${BASE_URL_V1}/news/by-districts`);
  url.searchParams.append("districts", districtIds.slice(0, 3).join(","));
  url.searchParams.append("perDistrict", String(perDistrict));
  url.searchParams.append("equalize", "true");
  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) return { groups: [], items: [] };
  const json = await res.json();
  return json.data || { groups: [], items: [] };
}

export {
  getNews,
  getNewsByDistricts,
  postNews,
  getSingleNews,
  getRelatedNews,
  trackNewsView,
  updateNews,
  deleteNews,
  toggleNewsFlags,
  adminGetNews,
  adminGetArticles,
};
