import api from "./api";

export type Address = {
  _id: string;
  label?: string;
  fullName?: string;
  phone?: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  isDefault?: boolean;
};

export type AddressResponse = {
  success: boolean;
  message?: string;
  address?: Address;
  addresses?: Address[];
  data?: unknown;
};

export type CreateAddressPayload = {
  label?: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  isDefault?: boolean;
};

export const getAddresses = async (): Promise<AddressResponse> => {
  const response = await api.get<AddressResponse>("/addresses");

  return response.data;
};

export const getAddressById = async (
  addressId: string
): Promise<AddressResponse> => {
  const response = await api.get<AddressResponse>(
    `/addresses/${addressId}`
  );

  return response.data;
};

export const createAddress = async (
  payload: CreateAddressPayload
): Promise<AddressResponse> => {
  const response = await api.post<AddressResponse>(
    "/addresses",
    payload
  );

  return response.data;
};

export const updateAddress = async (
  addressId: string,
  payload: Partial<CreateAddressPayload>
): Promise<AddressResponse> => {
  const response = await api.patch<AddressResponse>(
    `/addresses/${addressId}`,
    payload
  );

  return response.data;
};

export const deleteAddress = async (
  addressId: string
): Promise<AddressResponse> => {
  const response = await api.delete<AddressResponse>(
    `/addresses/${addressId}`
  );

  return response.data;
};

export const setDefaultAddress = async (
  addressId: string
): Promise<AddressResponse> => {
  const response = await api.patch<AddressResponse>(
    `/addresses/${addressId}/default`
  );

  return response.data;
};

export default {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};