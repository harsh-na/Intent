import { api } from "./api";

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export const notificationService = {
  async getNotifications() {
    const response = await api.get("/notifications");
    return response.data; // { success: true, notifications: [] }
  },

  async markAsRead(id: string) {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data; // { success: true, notification }
  },

  async markAllAsRead() {
    const response = await api.patch("/notifications/read-all");
    return response.data; // { success: true, notifications: [] }
  },
};
export default notificationService;
