import axios from "axios";
import { getToken } from "../helper/localStorage";
import { BASE_URL_V1 } from "./dashboard.services";

export async function submitCitizenForm(formData) {
  return axios({
    method: "POST",
    url: `${BASE_URL_V1}/citizen`,
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

export async function adminGetCitizenSubmissions(params = {}) {
  const token = getToken();
  return axios({
    method: "GET",
    url: `${BASE_URL_V1}/citizen/admin`,
    params,
    withCredentials: true,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

export async function adminUpdateCitizenSubmission(id, payload) {
  const token = getToken();
  return axios({
    method: "PATCH",
    url: `${BASE_URL_V1}/citizen/admin/${id}`,
    data: payload,
    withCredentials: true,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

export async function submitCorrectionReport(payload) {
  return axios({
    method: "POST",
    url: `${BASE_URL_V1}/corrections`,
    data: payload,
  });
}

export async function adminGetCorrections(params = {}) {
  const token = getToken();
  return axios({
    method: "GET",
    url: `${BASE_URL_V1}/corrections/admin`,
    params,
    withCredentials: true,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

export async function adminUpdateCorrection(id, payload) {
  const token = getToken();
  return axios({
    method: "PATCH",
    url: `${BASE_URL_V1}/corrections/admin/${id}`,
    data: payload,
    withCredentials: true,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

export async function adminGetActivityLogs(params = {}) {
  const token = getToken();
  return axios({
    method: "GET",
    url: `${BASE_URL_V1}/activity-logs`,
    params,
    withCredentials: true,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}
