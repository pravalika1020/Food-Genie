export type Food = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  price: number;
  discountPrice?: number;
  category?: string;
  restaurant?: string;
  rating?: number;
  reviewCount?: number;
  isVeg?: boolean;
  isAvailable?: boolean;
  preparationTime?: number;
  ingredients?: string[];
  tags?: string[];
  calories?: number;
  spiceLevel?: "mild" | "medium" | "spicy";
  createdAt?: string;
  updatedAt?: string;
};

export type FoodSearchParams = {
  search?: string;
  category?: string;
  restaurantId?: string;
  isVeg?: boolean;
  page?: number;
  limit?: number;
};

export type FoodResponse = {
  success: boolean;
  message?: string;
  food?: Food;
  foods?: Food[];
  data?: unknown;
};

export type FoodListResponse = {
  success: boolean;
  message?: string;
  foods: Food[];
  total?: number;
  page?: number;
  limit?: number;
};

export type FoodState = {
  foods: Food[];
  selectedFood: Food | null;
  error: string | null;
};