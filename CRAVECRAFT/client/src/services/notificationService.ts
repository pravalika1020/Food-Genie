import api from "./api";

export type Notification = {
  _id: string;
  title: string;
  message: string;
  type?: string;
  isRead?: boolean;
  data?: Record<string, unknown>;
  createdAt?: string;
};

export type NotificationResponse = {
  success: boolean;
  message?: string;
  notification?: Notification;
  notifications?: Notification[];
  data?: unknown;
};

export type RegisterDeviceTokenPayload = {
  token: string;
  platform: "android" | "ios" | "web";
  deviceId?: string;
};

export const getNotifications = async (): Promise<NotificationResponse> => {
  const response = await api.get<NotificationResponse>("/notifications");

  return response.data;
};

export const markNotificationAsRead = async (
  notificationId: string
): Promise<NotificationResponse> => {
  const response = await api.patch<NotificationResponse>(
    `/notifications/${notificationId}/read`
  );

  return response.data;
};

export const markAllNotificationsAsRead =
  async (): Promise<NotificationResponse> => {
    const response = await api.patch<NotificationResponse>(
      "/notifications/read-all"
    );

    return response.data;
  };

export const registerDeviceToken = async (
  payload: RegisterDeviceTokenPayload
): Promise<NotificationResponse> => {
  const response = await api.post<NotificationResponse>(
    "/notifications/device-token",
    payload
  );

  return response.data;
};

export default {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  registerDeviceToken,
};