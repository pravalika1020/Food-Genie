const mongoose = require("mongoose");

const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const Food = require("../models/Food");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const DeliveryPartner = require("../models/DeliveryPartner");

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

const normalizeDate = (value, fallback) => {
  if (!value) {
    return fallback;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date.");
  }

  return date;
};

const getDateRange = ({
  startDate,
  endDate,
  days = 30,
} = {}) => {
  const now = new Date();

  const defaultEnd = new Date(now);
  defaultEnd.setHours(23, 59, 59, 999);

  const defaultStart = new Date(now);
  defaultStart.setDate(
    defaultStart.getDate() - (Number(days) || 30) + 1
  );
  defaultStart.setHours(0, 0, 0, 0);

  const start = normalizeDate(
    startDate,
    defaultStart
  );

  const end = normalizeDate(
    endDate,
    defaultEnd
  );

  if (start > end) {
    throw new Error(
      "Start date cannot be after end date."
    );
  }

  return {
    start,
    end,
  };
};

const toNumber = (value) =>
  Number(value) || 0;

const roundMoney = (value) =>
  Math.round(
    (toNumber(value) + Number.EPSILON) * 100
  ) / 100;

const getOrderStatusFilter = () => ({
  $nin: [
    "cancelled",
    "rejected",
    "failed",
  ],
});

/*
|--------------------------------------------------------------------------
| Overview
|--------------------------------------------------------------------------
*/

const getOverview = async ({
  startDate,
  endDate,
  restaurantId,
} = {}) => {
  const { start, end } = getDateRange({
    startDate,
    endDate,
  });

  const orderFilter = {
    createdAt: {
      $gte: start,
      $lte: end,
    },
    status: getOrderStatusFilter(),
  };

  if (restaurantId) {
    validateObjectId(
      restaurantId,
      "restaurant ID"
    );

    orderFilter.restaurant = restaurantId;
  }

  const [
    orderStats,
    userStats,
    restaurantStats,
    foodStats,
  ] = await Promise.all([
    Order.aggregate([
      {
        $match: orderFilter,
      },
      {
        $group: {
          _id: null,
          totalOrders: {
            $sum: 1,
          },
          grossRevenue: {
            $sum: {
              $ifNull: [
                "$pricing.subtotal",
                0,
              ],
            },
          },
          discounts: {
            $sum: {
              $ifNull: [
                "$pricing.discount",
                0,
              ],
            },
          },
          deliveryFees: {
            $sum: {
              $ifNull: [
                "$pricing.deliveryFee",
                0,
              ],
            },
          },
          platformFees: {
            $sum: {
              $ifNull: [
                "$pricing.platformFee",
                0,
              ],
            },
          },
          tax: {
            $sum: {
              $ifNull: [
                "$pricing.tax",
                0,
              ],
            },
          },
          totalRevenue: {
            $sum: {
              $ifNull: [
                "$pricing.grandTotal",
                0,
              ],
            },
          },
          averageOrderValue: {
            $avg: {
              $ifNull: [
                "$pricing.grandTotal",
                0,
              ],
            },
          },
        },
      },
    ]),

    User.countDocuments({
      createdAt: {
        $gte: start,
        $lte: end,
      },
    }),

    Restaurant.countDocuments({
      createdAt: {
        $gte: start,
        $lte: end,
      },
    }),

    Food.countDocuments({
      createdAt: {
        $gte: start,
        $lte: end,
      },
    }),
  ]);

  const stats =
    orderStats[0] || {};

  return {
    period: {
      start,
      end,
    },
    orders: {
      total: toNumber(
        stats.totalOrders
      ),
      averageOrderValue:
        roundMoney(
          stats.averageOrderValue
        ),
    },
    revenue: {
      grossRevenue:
        roundMoney(
          stats.grossRevenue
        ),
      discounts:
        roundMoney(
          stats.discounts
        ),
      deliveryFees:
        roundMoney(
          stats.deliveryFees
        ),
      platformFees:
        roundMoney(
          stats.platformFees
        ),
      tax:
        roundMoney(stats.tax),
      totalRevenue:
        roundMoney(
          stats.totalRevenue
        ),
    },
    growth: {
      newUsers:
        toNumber(userStats),
      newRestaurants:
        toNumber(
          restaurantStats
        ),
      newFoods:
        toNumber(foodStats),
    },
  };
};

/*
|--------------------------------------------------------------------------
| Order Analytics
|--------------------------------------------------------------------------
*/

const getOrderAnalytics = async ({
  startDate,
  endDate,
  restaurantId,
} = {}) => {
  const { start, end } = getDateRange({
    startDate,
    endDate,
  });

  const match = {
    createdAt: {
      $gte: start,
      $lte: end,
    },
  };

  if (restaurantId) {
    validateObjectId(
      restaurantId,
      "restaurant ID"
    );

    match.restaurant = restaurantId;
  }

  const [
    statusBreakdown,
    dailyOrders,
    orderTypeBreakdown,
  ] = await Promise.all([
    Order.aggregate([
      {
        $match: match,
      },
      {
        $group: {
          _id: "$status",
          count: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]),

    Order.aggregate([
      {
        $match: {
          ...match,
          status: getOrderStatusFilter(),
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },
          orders: {
            $sum: 1,
          },
          revenue: {
            $sum: {
              $ifNull: [
                "$pricing.grandTotal",
                0,
              ],
            },
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]),

    Order.aggregate([
      {
        $match: {
          ...match,
          status: getOrderStatusFilter(),
        },
      },
      {
        $group: {
          _id: "$orderType",
          count: {
            $sum: 1,
          },
          revenue: {
            $sum: {
              $ifNull: [
                "$pricing.grandTotal",
                0,
              ],
            },
          },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]),
  ]);

  return {
    period: {
      start,
      end,
    },
    statusBreakdown,
    dailyOrders: dailyOrders.map(
      (item) => ({
        date: item._id,
        orders: item.orders,
        revenue:
          roundMoney(item.revenue),
      })
    ),
    orderTypeBreakdown:
      orderTypeBreakdown.map(
        (item) => ({
          orderType: item._id,
          orders: item.count,
          revenue:
            roundMoney(item.revenue),
        })
      ),
  };
};

/*
|--------------------------------------------------------------------------
| Revenue Analytics
|--------------------------------------------------------------------------
*/

const getRevenueAnalytics = async ({
  startDate,
  endDate,
  restaurantId,
} = {}) => {
  const { start, end } = getDateRange({
    startDate,
    endDate,
  });

  const match = {
    createdAt: {
      $gte: start,
      $lte: end,
    },
    status: getOrderStatusFilter(),
  };

  if (restaurantId) {
    validateObjectId(
      restaurantId,
      "restaurant ID"
    );

    match.restaurant = restaurantId;
  }

  const result =
    await Order.aggregate([
      {
        $match: match,
      },
      {
        $group: {
          _id: null,
          subtotal: {
            $sum: {
              $ifNull: [
                "$pricing.subtotal",
                0,
              ],
            },
          },
          discount: {
            $sum: {
              $ifNull: [
                "$pricing.discount",
                0,
              ],
            },
          },
          deliveryFee: {
            $sum: {
              $ifNull: [
                "$pricing.deliveryFee",
                0,
              ],
            },
          },
          platformFee: {
            $sum: {
              $ifNull: [
                "$pricing.platformFee",
                0,
              ],
            },
          },
          tax: {
            $sum: {
              $ifNull: [
                "$pricing.tax",
                0,
              ],
            },
          },
          tip: {
            $sum: {
              $ifNull: [
                "$pricing.tip",
                0,
              ],
            },
          },
          grandTotal: {
            $sum: {
              $ifNull: [
                "$pricing.grandTotal",
                0,
              ],
            },
          },
        },
      },
    ]);

  const data = result[0] || {};

  return {
    period: {
      start,
      end,
    },
    subtotal:
      roundMoney(data.subtotal),
    discount:
      roundMoney(data.discount),
    deliveryFee:
      roundMoney(data.deliveryFee),
    platformFee:
      roundMoney(data.platformFee),
    tax: roundMoney(data.tax),
    tip: roundMoney(data.tip),
    grandTotal:
      roundMoney(data.grandTotal),
  };
};

/*
|--------------------------------------------------------------------------
| Payment Analytics
|--------------------------------------------------------------------------
*/

const getPaymentAnalytics = async ({
  startDate,
  endDate,
} = {}) => {
  const { start, end } = getDateRange({
    startDate,
    endDate,
  });

  const [
    statusBreakdown,
    methodBreakdown,
    providerBreakdown,
  ] = await Promise.all([
    Payment.aggregate([
      {
        $match: {
          createdAt: {
            $gte: start,
            $lte: end,
          },
        },
      },
      {
        $group: {
          _id: "$status",
          count: {
            $sum: 1,
          },
          amount: {
            $sum: {
              $ifNull: [
                "$amount",
                0,
              ],
            },
          },
        },
      },
      {
        $sort: {
          amount: -1,
        },
      },
    ]),

    Payment.aggregate([
      {
        $match: {
          createdAt: {
            $gte: start,
            $lte: end,
          },
        },
      },
      {
        $group: {
          _id: "$method",
          count: {
            $sum: 1,
          },
          amount: {
            $sum: {
              $ifNull: [
                "$amount",
                0,
              ],
            },
          },
        },
      },
      {
        $sort: {
          amount: -1,
        },
      },
    ]),

    Payment.aggregate([
      {
        $match: {
          createdAt: {
            $gte: start,
            $lte: end,
          },
        },
      },
      {
        $group: {
          _id: "$provider",
          count: {
            $sum: 1,
          },
          amount: {
            $sum: {
              $ifNull: [
                "$amount",
                0,
              ],
            },
          },
        },
      },
      {
        $sort: {
          amount: -1,
        },
      },
    ]),
  ]);

  return {
    period: {
      start,
      end,
    },
    statusBreakdown:
      statusBreakdown.map(
        (item) => ({
          status: item._id,
          count: item.count,
          amount:
            roundMoney(item.amount),
        })
      ),
    methodBreakdown:
      methodBreakdown.map(
        (item) => ({
          method: item._id,
          count: item.count,
          amount:
            roundMoney(item.amount),
        })
      ),
    providerBreakdown:
      providerBreakdown.map(
        (item) => ({
          provider: item._id,
          count: item.count,
          amount:
            roundMoney(item.amount),
        })
      ),
  };
};

/*
|--------------------------------------------------------------------------
| Restaurant Analytics
|--------------------------------------------------------------------------
*/

const getRestaurantAnalytics = async ({
  restaurantId,
  startDate,
  endDate,
} = {}) => {
  validateObjectId(
    restaurantId,
    "restaurant ID"
  );

  const { start, end } = getDateRange({
    startDate,
    endDate,
  });

  const [
    orderStats,
    topFoods,
  ] = await Promise.all([
    Order.aggregate([
      {
        $match: {
          restaurant:
            new mongoose.Types.ObjectId(
              restaurantId
            ),
          createdAt: {
            $gte: start,
            $lte: end,
          },
          status:
            getOrderStatusFilter(),
        },
      },
      {
        $group: {
          _id: null,
          orders: {
            $sum: 1,
          },
          revenue: {
            $sum: {
              $ifNull: [
                "$pricing.grandTotal",
                0,
              ],
            },
          },
          averageOrderValue: {
            $avg: {
              $ifNull: [
                "$pricing.grandTotal",
                0,
              ],
            },
          },
        },
      },
    ]),

    Order.aggregate([
      {
        $match: {
          restaurant:
            new mongoose.Types.ObjectId(
              restaurantId
            ),
          createdAt: {
            $gte: start,
            $lte: end,
          },
          status:
            getOrderStatusFilter(),
        },
      },
      {
        $unwind: "$items",
      },
      {
        $group: {
          _id: "$items.food",
          name: {
            $first:
              "$items.name",
          },
          quantity: {
            $sum: {
              $ifNull: [
                "$items.quantity",
                0,
              ],
            },
          },
          revenue: {
            $sum: {
              $ifNull: [
                "$items.totalPrice",
                0,
              ],
            },
          },
        },
      },
      {
        $sort: {
          quantity: -1,
        },
      },
      {
        $limit: 10,
      },
    ]),
  ]);

  const stats =
    orderStats[0] || {};

  return {
    period: {
      start,
      end,
    },
    orders: toNumber(
      stats.orders
    ),
    revenue:
      roundMoney(stats.revenue),
    averageOrderValue:
      roundMoney(
        stats.averageOrderValue
      ),
    topFoods: topFoods.map(
      (food) => ({
        foodId: food._id,
        name: food.name,
        quantity:
          toNumber(food.quantity),
        revenue:
          roundMoney(food.revenue),
      })
    ),
  };
};

/*
|--------------------------------------------------------------------------
| Food Analytics
|--------------------------------------------------------------------------
*/

const getFoodAnalytics = async ({
  restaurantId,
  limit = 20,
} = {}) => {
  const match = {
    active: true,
  };

  if (restaurantId) {
    validateObjectId(
      restaurantId,
      "restaurant ID"
    );

    match.restaurant =
      restaurantId;
  }

  const foods =
    await Food.find(match)
      .sort({
        "stats.orderCount": -1,
        "rating.average": -1,
      })
      .limit(
        Math.min(
          100,
          Number(limit) || 20
        )
      )
      .select(
        "name restaurant category pricing rating stats featured availability"
      )
      .lean();

  return foods.map(
    (food) => ({
      foodId: food._id,
      name: food.name,
      restaurant:
        food.restaurant,
      category:
        food.category,
      rating:
        toNumber(
          food.rating?.average
        ),
      orderCount:
        toNumber(
          food.stats?.orderCount
        ),
      viewCount:
        toNumber(
          food.stats?.viewCount
        ),
      favoriteCount:
        toNumber(
          food.stats?.favoriteCount
        ),
      pricing:
        food.pricing || {},
      featured:
        Boolean(food.featured),
      available:
        food.availability?.isAvailable !==
          false,
    })
  );
};

/*
|--------------------------------------------------------------------------
| User Analytics
|--------------------------------------------------------------------------
*/

const getUserAnalytics = async ({
  startDate,
  endDate,
} = {}) => {
  const { start, end } = getDateRange({
    startDate,
    endDate,
  });

  const [
    newUsers,
    activeUsers,
    roleBreakdown,
  ] = await Promise.all([
    User.countDocuments({
      createdAt: {
        $gte: start,
        $lte: end,
      },
    }),

    Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: start,
            $lte: end,
          },
        },
      },
      {
        $group: {
          _id: "$user",
        },
      },
      {
        $count: "count",
      },
    ]),

    User.aggregate([
      {
        $match: {
          createdAt: {
            $gte: start,
            $lte: end,
          },
        },
      },
      {
        $group: {
          _id: "$role",
          count: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]),
  ]);

  return {
    period: {
      start,
      end,
    },
    newUsers,
    activeUsers:
      activeUsers[0]?.count || 0,
    roleBreakdown,
  };
};

/*
|--------------------------------------------------------------------------
| Delivery Analytics
|--------------------------------------------------------------------------
*/

const getDeliveryAnalytics = async ({
  startDate,
  endDate,
} = {}) => {
  const { start, end } = getDateRange({
    startDate,
    endDate,
  });

  const [
    partnerStats,
    deliveryStats,
  ] = await Promise.all([
    DeliveryPartner.aggregate([
      {
        $group: {
          _id: null,
          totalPartners: {
            $sum: 1,
          },
          onlinePartners: {
            $sum: {
              $cond: [
                {
                  $eq: [
                    "$isOnline",
                    true,
                  ],
                },
                1,
                0,
              ],
            },
          },
          availablePartners: {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $eq: [
                        "$isOnline",
                        true,
                      ],
                    },
                    {
                      $eq: [
                        "$available",
                        true,
                      ],
                    },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),

    Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: start,
            $lte: end,
          },
        },
      },
      {
        $group: {
          _id: "$status",
          count: {
            $sum: 1,
          },
        },
      },
    ]),
  ]);

  const partners =
    partnerStats[0] || {};

  return {
    period: {
      start,
      end,
    },
    partners: {
      total:
        toNumber(
          partners.totalPartners
        ),
      online:
        toNumber(
          partners.onlinePartners
        ),
      available:
        toNumber(
          partners.availablePartners
        ),
    },
    ordersByStatus:
      deliveryStats,
  };
};

/*
|--------------------------------------------------------------------------
| Daily Dashboard
|--------------------------------------------------------------------------
*/

const getDailyAnalytics = async ({
  date,
  restaurantId,
} = {}) => {
  const targetDate =
    date
      ? new Date(date)
      : new Date();

  if (
    Number.isNaN(
      targetDate.getTime()
    )
  ) {
    throw new Error(
      "Invalid date."
    );
  }

  const start = new Date(
    targetDate
  );

  start.setHours(
    0,
    0,
    0,
    0
  );

  const end = new Date(
    targetDate
  );

  end.setHours(
    23,
    59,
    59,
    999
  );

  return getOverview({
    startDate: start,
    endDate: end,
    restaurantId,
  });
};

/*
|--------------------------------------------------------------------------
| Platform Analytics
|--------------------------------------------------------------------------
*/

const getPlatformAnalytics = async ({
  startDate,
  endDate,
} = {}) => {
  const [
    overview,
    orders,
    revenue,
    payments,
    users,
    delivery,
  ] = await Promise.all([
    getOverview({
      startDate,
      endDate,
    }),

    getOrderAnalytics({
      startDate,
      endDate,
    }),

    getRevenueAnalytics({
      startDate,
      endDate,
    }),

    getPaymentAnalytics({
      startDate,
      endDate,
    }),

    getUserAnalytics({
      startDate,
      endDate,
    }),

    getDeliveryAnalytics({
      startDate,
      endDate,
    }),
  ]);

  return {
    overview,
    orders,
    revenue,
    payments,
    users,
    delivery,
  };
};

module.exports = {
  validateObjectId,
  getDateRange,
  getOverview,
  getOrderAnalytics,
  getRevenueAnalytics,
  getPaymentAnalytics,
  getRestaurantAnalytics,
  getFoodAnalytics,
  getUserAnalytics,
  getDeliveryAnalytics,
  getDailyAnalytics,
  getPlatformAnalytics,
};