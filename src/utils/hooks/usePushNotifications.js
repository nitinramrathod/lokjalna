"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getVapidPublicKey,
  subscribePush,
  unsubscribePush,
} from "@/utils/services/push.services";

const urlBase64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

export function usePushNotifications() {
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState("default");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window
    ) {
      setSupported(true);
      setPermission(Notification.permission);
      navigator.serviceWorker
        .getRegistration("/sw.js")
        .then(async (reg) => {
          if (reg) {
            const sub = await reg.pushManager.getSubscription();
            setSubscribed(Boolean(sub));
          }
        })
        .catch(() => {});
    }
  }, []);

  const enablePush = useCallback(async (preferences = undefined) => {
    setError("");
    if (!supported) {
      setError("Browser push notifications are not supported on this device.");
      return false;
    }

    setLoading(true);
    try {
      const perm = await Notification.requestPermission();
      setPermission(perm);
      if (perm !== "granted") {
        setError("Notification permission was denied. Please enable it in browser settings.");
        return false;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      const publicKey = await getVapidPublicKey();
      if (!publicKey) {
        setError("Push server VAPID public key is not configured yet.");
        return false;
      }

      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey),
        });
      }

      await subscribePush(subscription, preferences);
      setSubscribed(true);
      return true;
    } catch (err) {
      setError(err?.message || "Failed to enable push notifications.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [supported]);

  const disablePush = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const reg = await navigator.serviceWorker.getRegistration("/sw.js");
      if (reg) {
        const sub = await reg.pushManager.getSubscription();
        if (sub) {
          await unsubscribePush(sub.endpoint);
          await sub.unsubscribe();
        }
      }
      setSubscribed(false);
      return true;
    } catch (err) {
      setError(err?.message || "Failed to disable push notifications.");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    supported,
    permission,
    subscribed,
    loading,
    error,
    enablePush,
    disablePush,
  };
}
