import api from "./api";

export interface DeliveryOrder {
  id: string;
  orderId: string;
  restaurantName: string;
  restaurantAddress: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  amount: number;
  deliveryFee: number;
  status: DeliveryStatus;
  distanceKm?: number;
  estimatedMinutes?: number;
  createdAt?: string;
}

export type DeliveryStatus =
  | "available"
  | "assigned"
  | "picked_up"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface DeliveryStats {
  todayEarnings: number;
  todayDeliveries: number;
  totalEarnings: number;
  totalDeliveries: number;
  rating: number;
}

export interface AcceptDeliveryResponse {
  success: boolean;
  delivery: DeliveryOrder;
  message?: string;
}

export interface UpdateDeliveryStatusResponse {
  success: boolean;
  delivery: DeliveryOrder;
  message?: string;
}

export interface DeliveryListResponse {
  deliveries: DeliveryOrder[];
  total?: number;
}

const DELIVERY_BASE_PATH = "/deliveries";

export async function getAvailableDeliveries(
  token?: string | null,
): Promise<DeliveryOrder[]> {
  const response =
    await api.get<
      DeliveryOrder[] | DeliveryListResponse
    >(
      `${DELIVERY_BASE_PATH}/available`,
      {
        token,
      },
    );

  if (Array.isArray(response)) {
    return response;
  }

  return response.deliveries || [];
}

export async function getMyDeliveries(
  token?: string | null,
): Promise<DeliveryOrder[]> {
  const response =
    await api.get<
      DeliveryOrder[] | DeliveryListResponse
    >(
      `${DELIVERY_BASE_PATH}/my-deliveries`,
      {
        token,
      },
    );

  if (Array.isArray(response)) {
    return response;
  }

  return response.deliveries || [];
}

export async function getDeliveryById(
  deliveryId: string,
  token?: string | null,
): Promise<DeliveryOrder> {
  if (!deliveryId.trim()) {
    throw new Error(
      "Delivery ID is required.",
    );
  }

  return api.get<DeliveryOrder>(
    `${DELIVERY_BASE_PATH}/${encodeURIComponent(
      deliveryId,
    )}`,
    {
      token,
    },
  );
}

export async function acceptDelivery(
  deliveryId: string,
  token?: string | null,
): Promise<AcceptDeliveryResponse> {
  if (!deliveryId.trim()) {
    throw new Error(
      "Delivery ID is required.",
    );
  }

  return api.post<AcceptDeliveryResponse>(
    `${DELIVERY_BASE_PATH}/${encodeURIComponent(
      deliveryId,
    )}/accept`,
    undefined,
    {
      token,
    },
  );
}

export async function updateDeliveryStatus(
  deliveryId: string,
  status: DeliveryStatus,
  token?: string | null,
): Promise<UpdateDeliveryStatusResponse> {
  if (!deliveryId.trim()) {
    throw new Error(
      "Delivery ID is required.",
    );
  }

  if (!status) {
    throw new Error(
      "Delivery status is required.",
    );
  }

  return api.patch<UpdateDeliveryStatusResponse>(
    `${DELIVERY_BASE_PATH}/${encodeURIComponent(
      deliveryId,
    )}/status`,
    {
      status,
    },
    {
      token,
    },
  );
}

export async function markPickedUp(
  deliveryId: string,
  token?: string | null,
): Promise<UpdateDeliveryStatusResponse> {
  return updateDeliveryStatus(
    deliveryId,
    "picked_up",
    token,
  );
}

export async function markOutForDelivery(
  deliveryId: string,
  token?: string | null,
): Promise<UpdateDeliveryStatusResponse> {
  return updateDeliveryStatus(
    deliveryId,
    "out_for_delivery",
    token,
  );
}

export async function markDelivered(
  deliveryId: string,
  token?: string | null,
): Promise<UpdateDeliveryStatusResponse> {
  return updateDeliveryStatus(
    deliveryId,
    "delivered",
    token,
  );
}

export async function cancelDelivery(
  deliveryId: string,
  reason?: string,
  token?: string | null,
): Promise<UpdateDeliveryStatusResponse> {
  if (!deliveryId.trim()) {
    throw new Error(
      "Delivery ID is required.",
    );
  }

  return api.patch<UpdateDeliveryStatusResponse>(
    `${DELIVERY_BASE_PATH}/${encodeURIComponent(
      deliveryId,
    )}/cancel`,
    {
      reason: reason?.trim() || undefined,
    },
    {
      token,
    },
  );
}

export async function getDeliveryStats(
  token?: string | null,
): Promise<DeliveryStats> {
  return api.get<DeliveryStats>(
    `${DELIVERY_BASE_PATH}/stats`,
    {
      token,
    },
  );
}

const deliveryService = {
  getAvailableDeliveries,
  getMyDeliveries,
  getDeliveryById,
  acceptDelivery,
  updateDeliveryStatus,
  markPickedUp,
  markOutForDelivery,
  markDelivered,
  cancelDelivery,
  getDeliveryStats,
};

export default deliveryService;