import api from "./auth.services";

export const getReaderProfile = async () => {
  const res = await api.get("/reader/profile");
  return res.data.data;
};

export const updateReaderProfile = async (data) => {
  const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
  const res = await api.put("/reader/profile", data, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : {},
  });
  return res.data;
};

export const updateReaderPreferences = async (preferences) => {
  const res = await api.put("/reader/preferences", preferences);
  return res.data;
};

export const changeReaderPassword = async (payload) => {
  const res = await api.put("/reader/change-password", payload);
  return res.data;
};

export const deleteReaderAccount = async () => {
  const res = await api.delete("/reader/account");
  return res.data;
};

export const getBookmarks = async (page = 1, limit = 20) => {
  const res = await api.get("/bookmarks", { params: { page, limit } });
  return res.data;
};

export const addBookmark = async (newsId) => {
  const res = await api.post(`/bookmarks/${newsId}`);
  return res.data;
};

export const removeBookmark = async (newsId) => {
  const res = await api.delete(`/bookmarks/${newsId}`);
  return res.data;
};

export const checkBookmark = async (newsId) => {
  const res = await api.get(`/bookmarks/check/${newsId}`);
  return {
    saved: Boolean(res.data?.saved),
    count: Number(res.data?.count) || 0,
  };
};

export const getLikeStatus = async (newsId) => {
  const res = await api.get(`/likes/${newsId}`);
  return {
    liked: Boolean(res.data?.liked),
    count: Number(res.data?.count) || 0,
  };
};

export const likeArticle = async (newsId) => {
  const res = await api.post(`/likes/${newsId}`);
  return res.data;
};

export const unlikeArticle = async (newsId) => {
  const res = await api.delete(`/likes/${newsId}`);
  return res.data;
};
