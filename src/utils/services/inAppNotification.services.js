import api from "./auth.services";

export async function fetchInAppNotifications(limit = 20) {
  const res = await api.get("/in-app-notifications", { params: { limit } });
  return res.data;
}

export async function markInAppNotificationRead(id) {
  const res = await api.patch(`/in-app-notifications/${id}/read`);
  return res.data;
}

export async function markAllInAppNotificationsRead() {
  const res = await api.patch("/in-app-notifications/read-all");
  return res.data;
}
