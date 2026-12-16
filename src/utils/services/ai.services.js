import axios from "axios";
import { getToken } from "../helper/localStorage";
import { BASE_URL_V1 } from "./dashboard.services";

const jsonHeaders = () => {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const CONTENT_TYPE_LIMITS = {
  news: 10,
  article: 10,
  category: 50,
  tag: 50,
  faq: 50,
};

export async function researchWithAi(payload) {
  const res = await axios({
    method: "POST",
    url: `${BASE_URL_V1}/admin/ai/research`,
    headers: jsonHeaders(),
    withCredentials: true,
    data: payload,
    timeout: 110000,
  });
  return res.data;
}

export async function generateWithAi(payload) {
  const res = await axios({
    method: "POST",
    url: `${BASE_URL_V1}/admin/ai/generate`,
    headers: jsonHeaders(),
    withCredentials: true,
    data: payload,
    timeout: 180000,
  });
  return res.data;
}

export async function validateAiContent(payload) {
  const res = await axios({
    method: "POST",
    url: `${BASE_URL_V1}/admin/ai/validate`,
    headers: jsonHeaders(),
    withCredentials: true,
    data: payload,
  });
  return res.data;
}

export async function saveAiContent(payload) {
  const res = await axios({
    method: "POST",
    url: `${BASE_URL_V1}/admin/ai/save`,
    headers: jsonHeaders(),
    withCredentials: true,
    data: payload,
  });
  return res.data;
}

export async function uploadAiImage(file) {
  const token = getToken();
  const formData = new FormData();
  formData.append("image", file);
  const res = await axios({
    method: "POST",
    url: `${BASE_URL_V1}/admin/ai/upload-image`,
    headers: {
      "Content-Type": "multipart/form-data",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    withCredentials: true,
    data: formData,
  });
  return res.data;
}
