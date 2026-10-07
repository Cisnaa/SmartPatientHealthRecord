import api from "./api";

export interface NotificationItem {
  notificationId: number;
  userId: number;
  title: string;
  message: string;
  type: string;
  relatedEntityId?: number | null;
  isRead: boolean;
  createdAt: string;
}

export const notificationService = {
  async getMyNotifications(): Promise<NotificationItem[]> {
    const res = await api.get<NotificationItem[]>("/Notifications/my");
    return res.data;
  },

  async getUnreadCount(): Promise<number> {
    try {
      const res = await api.get<any>("/Notifications/unread-count");
      if (typeof res.data === "number") {
        return res.data;
      }
      if (res.data && typeof res.data.unreadCount === "number") {
        return res.data.unreadCount;
      }
      if (res.data && typeof res.data.count === "number") {
        return res.data.count;
      }
    } catch {
      // Fallback below
    }

    try {
      const list = await api.get<NotificationItem[]>("/Notifications/my?unreadOnly=true");
      if (Array.isArray(list.data)) {
        return list.data.filter((n) => !n.isRead).length;
      }
    } catch {
      // Return 0 if network or authentication issue
    }

    return 0;
  },

  async markAsRead(id: number): Promise<void> {
    await api.put(`/Notifications/${id}/read`);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("notifications-updated"));
    }
  },

  async markAllAsRead(): Promise<void> {
    await api.put("/Notifications/read-all");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("notifications-updated"));
    }
  },
};
