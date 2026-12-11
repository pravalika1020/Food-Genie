const mongoose = require("mongoose");

const Restaurant = require("../models/Restaurant");
const RestaurantOwner = require("../models/RestaurantOwner");

const normalizeText = (value) => {
  if (value === undefined || value === null) {
    return undefined;
  }

  return String(value).trim();
};

const normalizeEmail = (value) => {
  const email = normalizeText(value);
  return email ? email.toLowerCase() : undefined;
};

const normalizePhone = (value) => {
  return normalizeText(value);
};

const validateObjectId = (id, fieldName = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${fieldName}.`);
  }

  return id;
};

const sanitizeRestaurant = (restaurant) => {
  if (!restaurant) {
    return null;
  }

  if (
    typeof restaurant.toSafeObject ===
    "function"
  ) {
    return restaurant.toSafeObject();
  }

  return restaurant.toObject
    ? restaurant.toObject()
    : restaurant;
};

/*
|--------------------------------------------------------------------------
| Get Restaurant
|--------------------------------------------------------------------------
*/

const getRestaurantById = async (
  restaurantId,
  options = {}
) => {
  validateObjectId(
    restaurantId,
    "restaurant ID"
  );

  let query = Restaurant.findById(
    restaurantId
  );

  if (options.populateOwner) {
    query = query.populate({
      path: "owner",
      select:
        "user businessName verificationStatus active",
    });
  }

  const restaurant =
    await query;

  if (!restaurant) {
    throw new Error(
      "Restaurant not found."
    );
  }

  return restaurant;
};

/*
|--------------------------------------------------------------------------
| Get Restaurant By Slug
|--------------------------------------------------------------------------
*/

const getRestaurantBySlug = async (
  slug
) => {
  const normalizedSlug =
    normalizeText(slug)
      ?.toLowerCase();

  if (!normalizedSlug) {
    throw new Error(
      "Restaurant slug is required."
    );
  }

  const restaurant =
    await Restaurant.findOne({
      slug: normalizedSlug,
    });

  if (!restaurant) {
    throw new Error(
      "Restaurant not found."
    );
  }

  return restaurant;
};

/*
|--------------------------------------------------------------------------
| Check Restaurant Availability
|--------------------------------------------------------------------------
*/

const checkRestaurantAvailability = (
  restaurant
) => {
  if (!restaurant) {
    return {
      available: false,
      reason: "restaurant_not_found",
    };
  }

  if (restaurant.isActive === false) {
    return {
      available: false,
      reason: "restaurant_inactive",
    };
  }

  if (restaurant.isApproved === false) {
    return {
      available: false,
      reason: "restaurant_not_approved",
    };
  }

  if (restaurant.isOpen === false) {
    return {
      available: false,
      reason: "restaurant_closed",
    };
  }

  if (
    restaurant.isAcceptingOrders === false
  ) {
    return {
      available: false,
      reason: "orders_not_accepted",
    };
  }

  return {
    available: true,
    reason: null,
  };
};

/*
|--------------------------------------------------------------------------
| Check Delivery Serviceability
|--------------------------------------------------------------------------
*/

const canDeliverTo = (
  restaurant,
  distanceKm
) => {
  if (!restaurant) {
    return false;
  }

  if (
    typeof restaurant.canDeliverTo ===
    "function"
  ) {
    return restaurant.canDeliverTo(
      distanceKm
    );
  }

  if (
    !Number.isFinite(Number(distanceKm))
  ) {
    return false;
  }

  const maximumDistance =
    Number(
      restaurant.delivery?.maxDistanceKm
    );

  if (
    Number.isFinite(maximumDistance)
  ) {
    return (
      Number(distanceKm) <=
      maximumDistance
    );
  }

  return true;
};

/*
|--------------------------------------------------------------------------
| Create Restaurant
|--------------------------------------------------------------------------
*/

const createRestaurant = async ({
  userId,
  name,
  description,
  phone,
  email,
  address,
  location,
  cuisines,
  tags,
  images,
  delivery,
  features,
} = {}) => {
  validateObjectId(
    userId,
    "user ID"
  );

  const normalizedName =
    normalizeText(name);

  if (!normalizedName) {
    throw new Error(
      "Restaurant name is required."
    );
  }

  const normalizedPhone =
    normalizePhone(phone);

  const normalizedEmail =
    normalizeEmail(email);

  const duplicateConditions = [
    {
      name: normalizedName,
    },
  ];

  if (normalizedPhone) {
    duplicateConditions.push({
      phone: normalizedPhone,
    });
  }

  if (normalizedEmail) {
    duplicateConditions.push({
      email: normalizedEmail,
    });
  }

  const existingRestaurant =
    await Restaurant.findOne({
      $or: duplicateConditions,
    });

  if (existingRestaurant) {
    throw new Error(
      "A restaurant with these details already exists."
    );
  }

  const restaurant =
    await Restaurant.create({
      name: normalizedName,
      description:
        normalizeText(description),
      phone: normalizedPhone,
      email: normalizedEmail,
      address,
      location,
      cuisines,
      tags,
      images,
      delivery,
      features,
    });

  /*
  |--------------------------------------------------------------------------
  | Create owner relationship when an owner does not already have one
  |--------------------------------------------------------------------------
  */

  const existingOwner =
    await RestaurantOwner.findOne({
      user: userId,
    });

  if (!existingOwner) {
    await RestaurantOwner.create({
      user: userId,
      restaurant:
        restaurant._id,
    });
  } else if (
    !existingOwner.restaurant
  ) {
    existingOwner.restaurant =
      restaurant._id;

    await existingOwner.save();
  }

  return restaurant;
};

/*
|--------------------------------------------------------------------------
| Update Restaurant
|--------------------------------------------------------------------------
*/

const updateRestaurant = async (
  restaurantId,
  updates = {}
) => {
  const restaurant =
    await getRestaurantById(
      restaurantId
    );

  const allowedFields = [
    "name",
    "description",
    "phone",
    "email",
    "address",
    "location",
    "cuisines",
    "tags",
    "images",
    "delivery",
    "features",
    "operatingHours",
  ];

  for (const field of allowedFields) {
    if (
      Object.prototype.hasOwnProperty.call(
        updates,
        field
      )
    ) {
      restaurant[field] =
        updates[field];
    }
  }

  if (updates.name !== undefined) {
    restaurant.name =
      normalizeText(updates.name);
  }

  if (updates.email !== undefined) {
    restaurant.email =
      normalizeEmail(updates.email);
  }

  if (updates.phone !== undefined) {
    restaurant.phone =
      normalizePhone(updates.phone);
  }

  await restaurant.save();

  return restaurant;
};

/*
|--------------------------------------------------------------------------
| Set Restaurant Status
|--------------------------------------------------------------------------
*/

const updateRestaurantStatus = async (
  restaurantId,
  updates = {}
) => {
  const restaurant =
    await getRestaurantById(
      restaurantId
    );

  if (
    updates.isOpen !== undefined
  ) {
    restaurant.isOpen =
      Boolean(updates.isOpen);
  }

  if (
    updates.isAcceptingOrders !==
    undefined
  ) {
    restaurant.isAcceptingOrders =
      Boolean(
        updates.isAcceptingOrders
      );
  }

  if (
    updates.isActive !== undefined
  ) {
    restaurant.isActive =
      Boolean(updates.isActive);
  }

  await restaurant.save();

  return restaurant;
};

/*
|--------------------------------------------------------------------------
| Approve Restaurant
|--------------------------------------------------------------------------
*/

const updateRestaurantApproval =
  async (
    restaurantId,
    isApproved
  ) => {
    const restaurant =
      await getRestaurantById(
        restaurantId
      );

    restaurant.isApproved =
      Boolean(isApproved);

    await restaurant.save();

    return restaurant;
  };

/*
|--------------------------------------------------------------------------
| Get Owner Restaurant
|--------------------------------------------------------------------------
*/

const getOwnerRestaurant = async (
  userId
) => {
  validateObjectId(
    userId,
    "user ID"
  );

  const owner =
    await RestaurantOwner.findOne({
      user: userId,
      active: true,
    }).populate("restaurant");

  if (!owner) {
    throw new Error(
      "Restaurant owner profile not found."
    );
  }

  if (!owner.restaurant) {
    throw new Error(
      "No restaurant is associated with this account."
    );
  }

  return owner.restaurant;
};

/*
|--------------------------------------------------------------------------
| Get Restaurants
|--------------------------------------------------------------------------
*/

const findRestaurants = async ({
  page = 1,
  limit = 20,
  search,
  city,
  cuisine,
  activeOnly = true,
  approvedOnly = true,
} = {}) => {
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

  const filter = {};

  if (activeOnly) {
    filter.isActive = true;
  }

  if (approvedOnly) {
    filter.isApproved = true;
  }

  if (search) {
    const searchRegex =
      new RegExp(
        String(search).trim(),
        "i"
      );

    filter.$or = [
      {
        name: searchRegex,
      },
      {
        description: searchRegex,
      },
      {
        cuisines: searchRegex,
      },
      {
        tags: searchRegex,
      },
    ];
  }

  if (city) {
    filter["address.city"] =
      new RegExp(
        String(city).trim(),
        "i"
      );
  }

  if (cuisine) {
    filter.cuisines =
      new RegExp(
        String(cuisine).trim(),
        "i"
      );
  }

  const skip =
    (currentPage - 1) *
    pageSize;

  const [restaurants, total] =
    await Promise.all([
      Restaurant.find(filter)
        .sort({
          "rating.average": -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(pageSize),

      Restaurant.countDocuments(
        filter
      ),
    ]);

  return {
    restaurants,
    pagination: {
      page: currentPage,
      limit: pageSize,
      total,
      totalPages: Math.ceil(
        total / pageSize
      ),
      hasNextPage:
        currentPage * pageSize <
        total,
    },
  };
};

/*
|--------------------------------------------------------------------------
| Get Nearby Restaurants
|--------------------------------------------------------------------------
*/

const findNearbyRestaurants = async ({
  longitude,
  latitude,
  maxDistanceKm = 10,
  limit = 20,
} = {}) => {
  const lng = Number(longitude);
  const lat = Number(latitude);
  const distance = Number(
    maxDistanceKm
  );

  if (
    !Number.isFinite(lng) ||
    lng < -180 ||
    lng > 180 ||
    !Number.isFinite(lat) ||
    lat < -90 ||
    lat > 90
  ) {
    throw new Error(
      "Valid latitude and longitude are required."
    );
  }

  if (
    !Number.isFinite(distance) ||
    distance <= 0
  ) {
    throw new Error(
      "A valid maximum distance is required."
    );
  }

  const restaurants =
    await Restaurant.aggregate([
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates: [
              lng,
              lat,
            ],
          },
          distanceField:
            "distanceMeters",
          spherical: true,
          maxDistance:
            distance * 1000,
          query: {
            isActive: true,
            isApproved: true,
          },
        },
      },
      {
        $limit: Math.min(
          100,
          Math.max(
            1,
            Number(limit) || 20
          )
        ),
      },
      {
        $addFields: {
          distanceKm: {
            $divide: [
              "$distanceMeters",
              1000,
            ],
          },
        },
      },
    ]);

  return restaurants;
};

/*
|--------------------------------------------------------------------------
| Get Availability
|--------------------------------------------------------------------------
*/

const getRestaurantAvailability =
  async (restaurantId) => {
    const restaurant =
      await getRestaurantById(
        restaurantId
      );

    const availability =
      checkRestaurantAvailability(
        restaurant
      );

    return {
      restaurantId:
        restaurant._id,
      restaurantName:
        restaurant.name,
      ...availability,
    };
  };

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  sanitizeRestaurant,
  getRestaurantById,
  getRestaurantBySlug,
  checkRestaurantAvailability,
  canDeliverTo,
  createRestaurant,
  updateRestaurant,
  updateRestaurantStatus,
  updateRestaurantApproval,
  getOwnerRestaurant,
  findRestaurants,
  findNearbyRestaurants,
  getRestaurantAvailability,
};