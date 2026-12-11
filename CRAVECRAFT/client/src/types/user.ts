export type UserRole =
  | "user"
  | "admin"
  | "restaurant"
  | "delivery";

export type User = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role?: UserRole | string;
  profileImage?: string;
  avatar?: string;
  isVerified?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type UpdateUserPayload = {
  name?: string;
  email?: string;
  phone?: string;
  profileImage?: string;
};

export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

export type UserResponse = {
  success: boolean;
  message?: string;
  user?: User;
  data?: unknown;
};

export type UsersResponse = {
  success: boolean;
  message?: string;
  users?: User[];
  total?: number;
  page?: number;
  limit?: number;
  data?: unknown;
};

export type UserState = {
  user: User | null;
  error: string | null;
};