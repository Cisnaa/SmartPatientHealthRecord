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
    const res = await api.get<{ unreadCount: number }>("/Notifications/unread-count");
    return res.data.unreadCount;
  },

  async markAsRead(id: number): Promise<void> {
    await api.put(`/Notifications/${id}/read`);
  },

  async markAllAsRead(): Promise<void> {
    await api.put("/Notifications/read-all");
  },
};
