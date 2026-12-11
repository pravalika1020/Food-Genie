export type RestaurantLocation = {
  latitude?: number;
  longitude?: number;
};

export type Restaurant = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  logo?: string;
  cuisine?: string[];
  rating?: number;
  reviewCount?: number;
  deliveryTime?: number;
  deliveryFee?: number;
  minimumOrderValue?: number;
  isOpen?: boolean;
  isActive?: boolean;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  location?: RestaurantLocation;
  phone?: string;
  openingTime?: string;
  closingTime?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type RestaurantSearchParams = {
  search?: string;
  category?: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
  page?: number;
  limit?: number;
};

export type RestaurantResponse = {
  success: boolean;
  message?: string;
  restaurant?: Restaurant;
  restaurants?: Restaurant[];
  data?: unknown;
};

export type RestaurantMenuResponse = {
  success: boolean;
  message?: string;
  foods?: unknown[];
  data?: unknown;
};

export type RestaurantState = {
  restaurants: Restaurant[];
  selectedRestaurant: Restaurant | null;
  error: string | null;
};