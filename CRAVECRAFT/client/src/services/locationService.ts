import api from "./api";

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type LocationResponse = {
  success: boolean;
  message?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  data?: unknown;
};

export type NearbyLocationParams = {
  latitude: number;
  longitude: number;
  radius?: number;
};

export const updateUserLocation = async (
  coordinates: Coordinates
): Promise<LocationResponse> => {
  const response = await api.patch<LocationResponse>(
    "/users/location",
    coordinates
  );

  return response.data;
};

export const reverseGeocode = async (
  coordinates: Coordinates
): Promise<LocationResponse> => {
  const response = await api.get<LocationResponse>(
    "/addresses/reverse-geocode",
    {
      params: coordinates,
    }
  );

  return response.data;
};

export const checkServiceability = async (
  coordinates: Coordinates
): Promise<LocationResponse> => {
  const response = await api.get<LocationResponse>(
    "/restaurants/serviceability",
    {
      params: coordinates,
    }
  );

  return response.data;
};

export const getNearbyRestaurants = async (
  params: NearbyLocationParams
): Promise<LocationResponse> => {
  const response = await api.get<LocationResponse>(
    "/restaurants/nearby",
    {
      params,
    }
  );

  return response.data;
};

export default {
  updateUserLocation,
  reverseGeocode,
  checkServiceability,
  getNearbyRestaurants,
};