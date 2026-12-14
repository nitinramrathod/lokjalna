import api from "./auth.services";
import { BASE_URL_V1 } from "./dashboard.services";

export const getVapidPublicKey = async () => {
  if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) {
    return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  }
  try {
    const res = await fetch(`${BASE_URL_V1}/push/vapid-public-key`, { cache: "no-store" });
    const json = await res.json();
    return json.publicKey || "";
  } catch {
    return "";
  }
};

export const subscribePush = async (subscription, preferences) => {
  const res = await api.post("/push/subscribe", {
    endpoint: subscription.endpoint,
    keys: subscription.toJSON().keys,
    preferences,
  });
  return res.data;
};

export const unsubscribePush = async (endpoint) => {
  const res = await api.post("/push/unsubscribe", { endpoint });
  return res.data;
};

export const adminSendPush = async (payload) => {
  const res = await api.post("/push/admin/send", payload);
  return res.data;
};

export const adminGetPushLogs = async (page = 1) => {
  const res = await api.get("/push/admin/logs", { params: { page } });
  return res.data;
};

export const subscribeNewsletter = async (email) => {
  const res = await api.post("/newsletter/subscribe", { email });
  return res.data;
};
