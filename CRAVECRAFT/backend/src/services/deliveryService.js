const mongoose = require("mongoose");

const DeliveryPartner = require("../models/DeliveryPartner");
const Order = require("../models/Order");
const Restaurant = require("../models/Restaurant");
const Address = require("../models/Address");

const {
  calculateDistance,
} = require("../utils/calculateDistance");

const MAX_DELIVERY_DISTANCE_KM = Number(
  process.env.MAX_FREE_DELIVERY_DISTANCE_KM || 5
);

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const validateObjectId = (
  id,
  fieldName = "ID"
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${fieldName}.`);
  }

  return id;
};

const getCoordinates = (location) => {
  if (
    !location ||
    !Array.isArray(location.coordinates) ||
    location.coordinates.length !== 2
  ) {
    return null;
  }

  const [
    longitude,
    latitude,
  ] = location.coordinates;

  if (
    !Number.isFinite(Number(latitude)) ||
    !Number.isFinite(Number(longitude))
  ) {
    return null;
  }

  return {
    latitude: Number(latitude),
    longitude: Number(longitude),
  };
};

const calculateLocationDistance = (
  location1,
  location2
) => {
  const point1 =
    getCoordinates(location1);

  const point2 =
    getCoordinates(location2);

  if (!point1 || !point2) {
    return null;
  }

  return calculateDistance(
    point1.latitude,
    point1.longitude,
    point2.latitude,
    point2.longitude
  );
};

const isPartnerAvailable = (
  partner
) => {
  if (!partner) {
    return false;
  }

  if (
    typeof partner.canReceiveOrders ===
    "function"
  ) {
    return partner.canReceiveOrders();
  }

  return (
    partner.active !== false &&
    partner.isOnline === true &&
    partner.available === true
  );
};

/*
|--------------------------------------------------------------------------
| Get Delivery Partner Profile
|--------------------------------------------------------------------------
*/

const getPartnerByUserId = async (
  userId
) => {
  validateObjectId(
    userId,
    "user ID"
  );

  const partner =
    await DeliveryPartner.findOne({
      user: userId,
      active: true,
    }).populate(
      "currentOrder",
      "orderNumber status restaurant deliveryAddress"
    );

  if (!partner) {
    throw new Error(
      "Delivery partner profile not found."
    );
  }

  return partner;
};

/*
|--------------------------------------------------------------------------
| Get Partner By ID
|--------------------------------------------------------------------------
*/

const getPartnerById = async (
  partnerId
) => {
  validateObjectId(
    partnerId,
    "delivery partner ID"
  );

  const partner =
    await DeliveryPartner.findById(
      partnerId
    );

  if (!partner) {
    throw new Error(
      "Delivery partner not found."
    );
  }

  return partner;
};

/*
|--------------------------------------------------------------------------
| Update Availability
|--------------------------------------------------------------------------
*/

const updateAvailability = async ({
  userId,
  isOnline,
  available,
} = {}) => {
  const partner =
    await getPartnerByUserId(
      userId
    );

  if (
    isOnline !== undefined
  ) {
    if (isOnline) {
      if (
        typeof partner.goOnline ===
        "function"
      ) {
        partner.goOnline();
      } else {
        partner.isOnline = true;
      }
    } else {
      if (
        typeof partner.goOffline ===
        "function"
      ) {
        partner.goOffline();
      } else {
        partner.isOnline = false;
        partner.available = false;
      }
    }
  }

  if (
    available !== undefined
  ) {
    if (
      available &&
      partner.isOnline !== true
    ) {
      throw new Error(
        "Go online before becoming available for orders."
      );
    }

    if (
      available &&
      !isPartnerAvailable({
        ...partner.toObject(),
        available: true,
      })
    ) {
      throw new Error(
        "Delivery partner is not approved or active."
      );
    }

    partner.available =
      Boolean(available);
  }

  await partner.save();

  return partner;
};

/*
|--------------------------------------------------------------------------
| Update Location
|--------------------------------------------------------------------------
*/

const updateLocation = async ({
  userId,
  latitude,
  longitude,
} = {}) => {
  const partner =
    await getPartnerByUserId(
      userId
    );

  const lat = Number(
    latitude
  );

  const lng = Number(
    longitude
  );

  if (
    !Number.isFinite(lat) ||
    lat < -90 ||
    lat > 90
  ) {
    throw new Error(
      "Valid latitude is required."
    );
  }

  if (
    !Number.isFinite(lng) ||
    lng < -180 ||
    lng > 180
  ) {
    throw new Error(
      "Valid longitude is required."
    );
  }

  if (
    typeof partner.updateLocation ===
    "function"
  ) {
    partner.updateLocation({
      latitude: lat,
      longitude: lng,
    });
  } else {
    partner.location = {
      type: "Point",
      coordinates: [
        lng,
        lat,
      ],
    };
  }

  await partner.save();

  return partner;
};

/*
|--------------------------------------------------------------------------
| Find Available Delivery Partners
|--------------------------------------------------------------------------
*/

const findAvailablePartners = async ({
  restaurantLocation,
  maxDistanceKm =
    MAX_DELIVERY_DISTANCE_KM,
  limit = 10,
} = {}) => {
  const coordinates =
    getCoordinates(
      restaurantLocation
    );

  if (!coordinates) {
    return DeliveryPartner.find({
      active: true,
      isOnline: true,
      available: true,
    })
      .limit(limit)
      .sort({
        rating: -1,
      });
  }

  const maxDistanceMeters =
    Number(maxDistanceKm) *
    1000;

  return DeliveryPartner.find({
    active: true,
    isOnline: true,
    available: true,

    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [
            coordinates.longitude,
            coordinates.latitude,
          ],
        },
        $maxDistance:
          maxDistanceMeters,
      },
    },
  }).limit(limit);
};

/*
|--------------------------------------------------------------------------
| Get Available Orders
|--------------------------------------------------------------------------
*/

const getAvailableOrders = async ({
  userId,
  limit = 20,
} = {}) => {
  const partner =
    await getPartnerByUserId(
      userId
    );

  if (
    !isPartnerAvailable(
      partner
    )
  ) {
    return [];
  }

  const orders =
    await Order.find({
      deliveryPartner: null,
      status: {
        $in: [
          "ready_for_pickup",
          "confirmed",
          "preparing",
        ],
      },
    })
      .populate(
        "restaurant",
        "name location address phone"
      )
      .sort({
        createdAt: 1,
      })
      .limit(
        Math.min(
          100,
          Number(limit) || 20
        )
      );

  const result = [];

  for (const order of orders) {
    const restaurantLocation =
      order.restaurant?.location;

    const distanceKm =
      calculateLocationDistance(
        partner.location,
        restaurantLocation
      );

    result.push({
      order,
      distanceKm,
    });
  }

  return result;
};

/*
|--------------------------------------------------------------------------
| Assign Partner To Order
|--------------------------------------------------------------------------
*/

const assignPartnerToOrder = async ({
  orderId,
  partnerId,
} = {}) => {
  validateObjectId(
    orderId,
    "order ID"
  );

  validateObjectId(
    partnerId,
    "delivery partner ID"
  );

  const partner =
    await getPartnerById(
      partnerId
    );

  if (
    !isPartnerAvailable(
      partner
    )
  ) {
    throw new Error(
      "Delivery partner is not available."
    );
  }

  const order =
    await Order.findOneAndUpdate(
      {
        _id: orderId,
        deliveryPartner: null,
        status: {
          $in: [
            "ready_for_pickup",
            "confirmed",
            "preparing",
          ],
        },
      },
      {
        $set: {
          deliveryPartner:
            partner._id,
          status:
            "assigned",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

  if (!order) {
    throw new Error(
      "Order is no longer available for assignment."
    );
  }

  partner.currentOrder =
    order._id;

  partner.available = false;

  if (
    typeof partner.assignOrder ===
    "function"
  ) {
    partner.assignOrder(
      order._id
    );
  }

  await partner.save();

  return order;
};

/*
|--------------------------------------------------------------------------
| Accept Order
|--------------------------------------------------------------------------
*/

const acceptOrder = async ({
  userId,
  orderId,
} = {}) => {
  validateObjectId(
    orderId,
    "order ID"
  );

  const partner =
    await getPartnerByUserId(
      userId
    );

  if (
    !isPartnerAvailable(
      partner
    )
  ) {
    throw new Error(
      "You are not available to accept orders."
    );
  }

  const order =
    await Order.findOneAndUpdate(
      {
        _id: orderId,
        deliveryPartner: null,
        status: {
          $in: [
            "ready_for_pickup",
            "confirmed",
            "preparing",
          ],
        },
      },
      {
        $set: {
          deliveryPartner:
            partner._id,
          status:
            "assigned",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

  if (!order) {
    throw new Error(
      "This order has already been assigned or is no longer available."
    );
  }

  partner.currentOrder =
    order._id;

  partner.available = false;

  if (
    typeof partner.assignOrder ===
    "function"
  ) {
    partner.assignOrder(
      order._id
    );
  }

  await partner.save();

  return order;
};

/*
|--------------------------------------------------------------------------
| Mark Pickup
|--------------------------------------------------------------------------
*/

const pickupOrder = async ({
  userId,
  orderId,
} = {}) => {
  validateObjectId(
    orderId,
    "order ID"
  );

  const partner =
    await getPartnerByUserId(
      userId
    );

  const order =
    await Order.findOne({
      _id: orderId,
      deliveryPartner:
        partner._id,
    });

  if (!order) {
    throw new Error(
      "Order is not assigned to you."
    );
  }

  if (
    ![
      "assigned",
      "ready_for_pickup",
    ].includes(order.status)
  ) {
    throw new Error(
      `Order cannot be picked up while it is "${order.status}".`
    );
  }

  order.status =
    "picked_up";

  if (
    typeof order.addStatusHistory ===
    "function"
  ) {
    order.addStatusHistory(
      "picked_up",
      partner.user,
      "Order picked up by delivery partner."
    );
  }

  await order.save();

  return order;
};

/*
|--------------------------------------------------------------------------
| Start Delivery
|--------------------------------------------------------------------------
*/

const startDelivery = async ({
  userId,
  orderId,
} = {}) => {
  validateObjectId(
    orderId,
    "order ID"
  );

  const partner =
    await getPartnerByUserId(
      userId
    );

  const order =
    await Order.findOne({
      _id: orderId,
      deliveryPartner:
        partner._id,
    });

  if (!order) {
    throw new Error(
      "Order is not assigned to you."
    );
  }

  if (
    order.status !==
    "picked_up"
  ) {
    throw new Error(
      "Order must be picked up before starting delivery."
    );
  }

  order.status =
    "out_for_delivery";

  if (
    typeof order.addStatusHistory ===
    "function"
  ) {
    order.addStatusHistory(
      "out_for_delivery",
      partner.user,
      "Delivery started."
    );
  }

  await order.save();

  return order;
};

/*
|--------------------------------------------------------------------------
| Complete Delivery
|--------------------------------------------------------------------------
*/

const completeDelivery = async ({
  userId,
  orderId,
  recipientName,
  deliveryProof,
  note,
} = {}) => {
  validateObjectId(
    orderId,
    "order ID"
  );

  const partner =
    await getPartnerByUserId(
      userId
    );

  const order =
    await Order.findOne({
      _id: orderId,
      deliveryPartner:
        partner._id,
    });

  if (!order) {
    throw new Error(
      "Order is not assigned to you."
    );
  }

  if (
    ![
      "picked_up",
      "out_for_delivery",
    ].includes(order.status)
  ) {
    throw new Error(
      "Order cannot be marked as delivered in its current status."
    );
  }

  order.status =
    "delivered";

  /*
  |--------------------------------------------------------------------------
  | Support both current and future delivery schemas
  |--------------------------------------------------------------------------
  */

  if (order.delivery) {
    order.delivery.deliveredAt =
      new Date();

    if (recipientName) {
      order.delivery.recipientName =
        recipientName;
    }

    if (deliveryProof) {
      order.delivery.deliveryProof =
        deliveryProof;
    }

    if (note) {
      order.delivery.deliveryNote =
        note;
    }
  }

  if (
    typeof order.addStatusHistory ===
    "function"
  ) {
    order.addStatusHistory(
      "delivered",
      partner.user,
      note ||
        "Order delivered successfully."
    );
  }

  await order.save();

  if (
    typeof partner.releaseOrder ===
    "function"
  ) {
    partner.releaseOrder();
  } else {
    partner.currentOrder =
      null;
    partner.available = true;
  }

  partner.available = true;

  await partner.save();

  return order;
};

/*
|--------------------------------------------------------------------------
| Mark Delivery Failed
|--------------------------------------------------------------------------
*/

const markDeliveryFailed = async ({
  userId,
  orderId,
  reason,
} = {}) => {
  validateObjectId(
    orderId,
    "order ID"
  );

  const partner =
    await getPartnerByUserId(
      userId
    );

  const order =
    await Order.findOne({
      _id: orderId,
      deliveryPartner:
        partner._id,
    });

  if (!order) {
    throw new Error(
      "Order is not assigned to you."
    );
  }

  if (
    [
      "delivered",
      "cancelled",
    ].includes(order.status)
  ) {
    throw new Error(
      "This order cannot be marked as delivery failed."
    );
  }

  order.status =
    "delivery_failed";

  if (order.delivery) {
    order.delivery.failureReason =
      reason ||
      "Delivery failed";

    order.delivery.failedAt =
      new Date();
  }

  if (
    typeof order.addStatusHistory ===
    "function"
  ) {
    order.addStatusHistory(
      "delivery_failed",
      partner.user,
      reason ||
        "Delivery failed."
    );
  }

  await order.save();

  if (
    typeof partner.releaseOrder ===
    "function"
  ) {
    partner.releaseOrder();
  } else {
    partner.currentOrder =
      null;
  }

  partner.available = true;

  await partner.save();

  return order;
};

/*
|--------------------------------------------------------------------------
| Get Current Order
|--------------------------------------------------------------------------
*/

const getCurrentOrder = async (
  userId
) => {
  const partner =
    await getPartnerByUserId(
      userId
    );

  if (!partner.currentOrder) {
    return null;
  }

  return Order.findOne({
    _id:
      partner.currentOrder,
    deliveryPartner:
      partner._id,
  })
    .populate(
      "restaurant",
      "name phone location address"
    );
};

/*
|--------------------------------------------------------------------------
| Get Delivery History
|--------------------------------------------------------------------------
*/

const getDeliveryHistory = async ({
  userId,
  page = 1,
  limit = 20,
} = {}) => {
  const partner =
    await getPartnerByUserId(
      userId
    );

  const currentPage = Math.max(
    1,
    Number(page) || 1
  );

  const pageSize = Math.min(
    100,
    Math.max(
      1,
      Number(limit) || 20
    )
  );

  const filter = {
    deliveryPartner:
      partner._id,

    status: {
      $in: [
        "delivered",
        "delivery_failed",
      ],
    },
  };

  const skip =
    (currentPage - 1) *
    pageSize;

  const [
    orders,
    total,
  ] = await Promise.all([
    Order.find(filter)
      .populate(
        "restaurant",
        "name slug images"
      )
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(pageSize),

    Order.countDocuments(
      filter
    ),
  ]);

  return {
    orders,
    pagination: {
      page:
        currentPage,
      limit:
        pageSize,
      total,
      totalPages:
        Math.ceil(
          total / pageSize
        ),
      hasNextPage:
        currentPage *
          pageSize <
        total,
    },
  };
};

/*
|--------------------------------------------------------------------------
| Get Earnings
|--------------------------------------------------------------------------
*/

const getEarnings = async ({
  userId,
  startDate,
  endDate,
} = {}) => {
  const partner =
    await getPartnerByUserId(
      userId
    );

  const filter = {
    deliveryPartner:
      partner._id,

    status:
      "delivered",
  };

  if (
    startDate ||
    endDate
  ) {
    filter.createdAt = {};

    if (startDate) {
      filter.createdAt.$gte =
        new Date(startDate);
    }

    if (endDate) {
      filter.createdAt.$lte =
        new Date(endDate);
    }
  }

  const orders =
    await Order.find(
      filter
    ).select(
      "orderNumber pricing deliveryPartnerEarning createdAt"
    );

  let totalEarnings = 0;

  const deliveries =
    orders.map((order) => {
      const earning =
        Number(
          order.deliveryPartnerEarning ??
            order.pricing
              ?.deliveryPartnerEarning ??
            0
        );

      totalEarnings +=
        Number.isFinite(
          earning
        )
          ? earning
          : 0;

      return {
        orderId:
          order._id,
        orderNumber:
          order.orderNumber,
        earning:
          Number(
            earning.toFixed(2)
          ),
        deliveredAt:
          order.createdAt,
      };
    });

  return {
    totalEarnings:
      Number(
        totalEarnings.toFixed(2)
      ),

    totalDeliveries:
      deliveries.length,

    deliveries,
  };
};

/*
|--------------------------------------------------------------------------
| Check Restaurant Serviceability
|--------------------------------------------------------------------------
*/

const checkRestaurantServiceability = async ({
  restaurantId,
  addressId,
  userId,
} = {}) => {
  validateObjectId(
    restaurantId,
    "restaurant ID"
  );

  validateObjectId(
    addressId,
    "address ID"
  );

  validateObjectId(
    userId,
    "user ID"
  );

  const [
    restaurant,
    address,
  ] = await Promise.all([
    Restaurant.findById(
      restaurantId
    ),
    Address.findOne({
      _id: addressId,
      user: userId,
      active: true,
    }),
  ]);

  if (!restaurant) {
    throw new Error(
      "Restaurant not found."
    );
  }

  if (!address) {
    throw new Error(
      "Delivery address not found."
    );
  }

  const distanceKm =
    calculateLocationDistance(
      restaurant.location,
      address.location
    );

  if (
    distanceKm === null
  ) {
    return {
      serviceable: true,
      distanceKm: null,
      reason:
        "Distance could not be calculated.",
    };
  }

  if (
    typeof restaurant.canDeliverTo ===
    "function"
  ) {
    const serviceable =
      restaurant.canDeliverTo(
        distanceKm
      );

    return {
      serviceable,
      distanceKm,
      reason: serviceable
        ? "Delivery available."
        : "Address is outside the restaurant delivery area.",
    };
  }

  return {
    serviceable:
      distanceKm <=
      MAX_DELIVERY_DISTANCE_KM,

    distanceKm,

    reason:
      distanceKm <=
      MAX_DELIVERY_DISTANCE_KM
        ? "Delivery available."
        : "Address is outside the delivery area.",
  };
};

module.exports = {
  validateObjectId,
  getPartnerByUserId,
  getPartnerById,
  updateAvailability,
  updateLocation,
  findAvailablePartners,
  getAvailableOrders,
  assignPartnerToOrder,
  acceptOrder,
  pickupOrder,
  startDelivery,
  completeDelivery,
  markDeliveryFailed,
  getCurrentOrder,
  getDeliveryHistory,
  getEarnings,
  checkRestaurantServiceability,
};