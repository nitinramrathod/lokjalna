import axios from "axios";
import { getToken } from "../helper/localStorage";

export const BASE_URL_V1 =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1";

const authHeaders = (isMultipart = true) => {
  const token = getToken();
  const headers = {};
  if (isMultipart) {
    headers["Content-Type"] = "multipart/form-data";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

const fetchCategories = (params = {}) =>
  axios({
    method: "GET",
    url: `${BASE_URL_V1}/category`,
    params,
  });

const changeNewsStatus = (id, data) =>
  axios({
    method: "POST",
    url: `${BASE_URL_V1}/admin/news/change-status/${id}`,
    headers: authHeaders(true),
    data,
  });

const postCategory = (data) =>
  axios({
    method: "POST",
    url: `${BASE_URL_V1}/category`,
    headers: authHeaders(true),
    data,
  });

const postTag = (data) =>
  axios({
    method: "POST",
    url: `${BASE_URL_V1}/tag`,
    headers: authHeaders(true),
    data,
  });

const postUser = (data) =>
  axios({
    method: "POST",
    url: `${BASE_URL_V1}/user`,
    headers: authHeaders(true),
    data,
  });

const updateUser = (data, id) =>
  axios({
    method: "PUT",
    url: `${BASE_URL_V1}/user/${id}`,
    headers: authHeaders(true),
    data,
  });

const getUserDetail = (id) =>
  axios({
    method: "GET",
    url: `${BASE_URL_V1}/user/${id}`,
    headers: authHeaders(true),
  });

const deleteTag = (id) =>
  axios({
    method: "DELETE",
    url: `${BASE_URL_V1}/tag/${id}`,
    headers: authHeaders(true),
  });

const deleteSubmission = (id) =>
  axios({
    method: "DELETE",
    url: `${BASE_URL_V1}/submission/${id}`,
    headers: authHeaders(true),
  });

const deleteUser = (id) =>
  axios({
    method: "DELETE",
    url: `${BASE_URL_V1}/user/${id}`,
    headers: authHeaders(true),
  });

const deleteCategory = (id) =>
  axios({
    method: "DELETE",
    url: `${BASE_URL_V1}/category/${id}`,
    headers: authHeaders(true),
  });

const fetchTags = (params = {}) =>
  axios({
    method: "GET",
    url: `${BASE_URL_V1}/tag`,
    params,
  });

const fetchSubmissions = (params = {}) =>
  axios({
    method: "GET",
    url: `${BASE_URL_V1}/submission`,
    params,
    headers: authHeaders(false),
  });

const fetchUsers = (params = {}) =>
  axios({
    method: "GET",
    url: `${BASE_URL_V1}/user`,
    params,
    headers: authHeaders(false),
  });

const fetchPublicWriters = () =>
  axios({
    method: "GET",
    url: `${BASE_URL_V1}/user/writers`,
  });

const fetchStats = () =>
  axios({
    method: "GET",
    url: `${BASE_URL_V1}/dashboard/stats`,
    headers: authHeaders(false),
  });

export {
  fetchCategories,
  fetchTags,
  fetchStats,
  changeNewsStatus,
  postCategory,
  postTag,
  deleteTag,
  deleteCategory,
  fetchUsers,
  fetchPublicWriters,
  postUser,
  getUserDetail,
  deleteUser,
  fetchSubmissions,
  deleteSubmission,
  updateUser,
};
