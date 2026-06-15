const STORAGE_KEY = "support_notifications";

export const getNotifications = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Notification load failed", error);
    return [];
  }
};

export const addNotification = (type, message) => {
  const next = [
    {
      id: Date.now(),
      type,
      message,
      createdAt: new Date().toLocaleString(),
    },
    ...getNotifications(),
  ].slice(0, 12);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
};

export const clearNotifications = () => {
  localStorage.removeItem(STORAGE_KEY);
};
