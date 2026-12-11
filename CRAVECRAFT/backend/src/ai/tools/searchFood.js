const mongoose = require("mongoose");

const Food = require("../../models/Food");
const Restaurant = require("../../models/Restaurant");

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

const normalizeArray = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(Boolean)
    .map((item) =>
      String(item)
        .trim()
        .toLowerCase()
    );
};

const normalizeLimit = (limit) => {
  const value = Number(limit);

  if (!Number.isFinite(value)) {
    return 10;
  }

  return Math.min(
    50,
    Math.max(1, Math.floor(value))
  );
};

const escapeRegex = (value) =>
  String(value).replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

/*
|--------------------------------------------------------------------------
| Build Search Filter
|--------------------------------------------------------------------------
*/

const buildFoodSearchFilter = ({
  query,
  restaurantId,
  categoryId,
  foodType,
  dietaryTags,
  minPrice,
  maxPrice,
  featured,
} = {}) => {
  const filter = {
    active: true,
  };

  if (restaurantId) {
    validateObjectId(
      restaurantId,
      "restaurant ID"
    );

    filter.restaurant = restaurantId;
  }

  if (categoryId) {
    validateObjectId(
      categoryId,
      "category ID"
    );

    filter.category = categoryId;
  }

  if (foodType) {
    filter.foodType = foodType;
  }

  const tags =
    normalizeArray(dietaryTags);

  if (tags.length > 0) {
    filter.dietaryTags = {
      $in: tags,
    };
  }

  const minimum =
    minPrice !== undefined &&
    minPrice !== null
      ? Number(minPrice)
      : null;

  const maximum =
    maxPrice !== undefined &&
    maxPrice !== null
      ? Number(maxPrice)
      : null;

  if (
    minimum !== null &&
    !Number.isFinite(minimum)
  ) {
    throw new Error(
      "Invalid minimum price."
    );
  }

  if (
    maximum !== null &&
    !Number.isFinite(maximum)
  ) {
    throw new Error(
      "Invalid maximum price."
    );
  }

  if (
    minimum !== null &&
    minimum < 0
  ) {
    throw new Error(
      "Minimum price cannot be negative."
    );
  }

  if (
    maximum !== null &&
    maximum < 0
  ) {
    throw new Error(
      "Maximum price cannot be negative."
    );
  }

  if (
    minimum !== null &&
    maximum !== null &&
    minimum > maximum
  ) {
    throw new Error(
      "Minimum price cannot exceed maximum price."
    );
  }

  if (
    minimum !== null ||
    maximum !== null
  ) {
    filter["pricing.finalPrice"] = {};

    if (minimum !== null) {
      filter["pricing.finalPrice"].$gte =
        minimum;
    }

    if (maximum !== null) {
      filter["pricing.finalPrice"].$lte =
        maximum;
    }
  }

  if (
    featured !== undefined &&
    featured !== null
  ) {
    filter.featured =
      featured === true ||
      featured === "true";
  }

  if (query) {
    const searchTerm =
      String(query).trim();

    if (searchTerm.length > 0) {
      const regex = new RegExp(
        escapeRegex(searchTerm),
        "i"
      );

      filter.$or = [
        {
          name: regex,
        },
        {
          description: regex,
        },
        {
          tags: regex,
        },
        {
          dietaryTags: regex,
        },
        {
          foodType: regex,
        },
      ];
    }
  }

  return filter;
};

/*
|--------------------------------------------------------------------------
| Restaurant Availability
|--------------------------------------------------------------------------
*/

const isRestaurantAvailable = (
  restaurant
) => {
  if (!restaurant) {
    return false;
  }

  if (
    restaurant.isActive === false ||
    restaurant.isApproved === false
  ) {
    return false;
  }

  if (
    restaurant.active === false
  ) {
    return false;
  }

  return true;
};

/*
|--------------------------------------------------------------------------
| Food Availability
|--------------------------------------------------------------------------
*/

const isFoodAvailable = (
  food
) => {
  if (!food) {
    return false;
  }

  if (food.active === false) {
    return false;
  }

  if (
    food.availability &&
    food.availability.isAvailable ===
      false
  ) {
    return false;
  }

  if (
    typeof food.isOrderable ===
    "function"
  ) {
    return food.isOrderable();
  }

  return true;
};

/*
|--------------------------------------------------------------------------
| Safe Food Object
|--------------------------------------------------------------------------
*/

const toSafeFood = (
  food
) => {
  if (!food) {
    return null;
  }

  if (
    typeof food.toSafeObject ===
    "function"
  ) {
    return food.toSafeObject();
  }

  if (
    typeof food.toObject ===
    "function"
  ) {
    return food.toObject();
  }

  return food;
};

/*
|--------------------------------------------------------------------------
| Search Food
|--------------------------------------------------------------------------
*/

const searchFood = async ({
  query,
  restaurantId,
  categoryId,
  foodType,
  dietaryTags,
  minPrice,
  maxPrice,
  featured,
  limit = 10,
  includeUnavailable = false,
} = {}) => {
  const searchLimit =
    normalizeLimit(limit);

  const filter =
    buildFoodSearchFilter({
      query,
      restaurantId,
      categoryId,
      foodType,
      dietaryTags,
      minPrice,
      maxPrice,
      featured,
    });

  const foods =
    await Food.find(filter)
      .populate(
        "restaurant",
        "name slug images rating isActive isApproved isOpen isAcceptingOrders"
      )
      .populate(
        "category",
        "name slug image active"
      )
      .sort({
        featured: -1,
        "rating.average": -1,
        "stats.orderCount": -1,
        displayOrder: 1,
        name: 1,
      })
      .limit(
        Math.min(
          100,
          searchLimit * 3
        )
      );

  const filteredFoods =
    foods.filter((food) => {
      const restaurantAvailable =
        isRestaurantAvailable(
          food.restaurant
        );

      const foodAvailable =
        isFoodAvailable(food);

      if (
        includeUnavailable
      ) {
        return true;
      }

      return (
        restaurantAvailable &&
        foodAvailable
      );
    });

  return filteredFoods
    .slice(0, searchLimit)
    .map((food) => ({
      ...toSafeFood(food),
      searchMatch: {
        available:
          isFoodAvailable(food) &&
          isRestaurantAvailable(
            food.restaurant
          ),
        restaurantAvailable:
          isRestaurantAvailable(
            food.restaurant
          ),
      },
    }));
};

/*
|--------------------------------------------------------------------------
| Search Food By Name
|--------------------------------------------------------------------------
*/

const searchFoodByName = async (
  name,
  options = {}
) => {
  if (!name) {
    throw new Error(
      "Food name is required."
    );
  }

  return searchFood({
    ...options,
    query: name,
  });
};

/*
|--------------------------------------------------------------------------
| Get Food By ID
|--------------------------------------------------------------------------
*/

const getFoodById = async (
  foodId,
  {
    includeUnavailable = false,
  } = {}
) => {
  validateObjectId(
    foodId,
    "food ID"
  );

  const food =
    await Food.findById(
      foodId
    )
      .populate(
        "restaurant",
        "name slug images rating isActive isApproved isOpen isAcceptingOrders"
      )
      .populate(
        "category",
        "name slug image active"
      );

  if (!food) {
    throw new Error(
      "Food item not found."
    );
  }

  const available =
    isFoodAvailable(food) &&
    isRestaurantAvailable(
      food.restaurant
    );

  if (
    !includeUnavailable &&
    !available
  ) {
    throw new Error(
      "Food item is currently unavailable."
    );
  }

  return {
    ...toSafeFood(food),
    searchMatch: {
      available,
      restaurantAvailable:
        isRestaurantAvailable(
          food.restaurant
        ),
    },
  };
};

/*
|--------------------------------------------------------------------------
| Search Food For AI
|--------------------------------------------------------------------------
*/

const searchFoodForAI = async ({
  query,
  budget,
  dietaryPreference,
  cuisine,
  restaurantId,
  limit = 5,
} = {}) => {
  let resolvedMinPrice;
  let resolvedMaxPrice;

  if (
    budget !== undefined &&
    budget !== null
  ) {
    const budgetValue =
      Number(budget);

    if (
      !Number.isFinite(
        budgetValue
      ) ||
      budgetValue < 0
    ) {
      throw new Error(
        "Invalid budget."
      );
    }

    resolvedMaxPrice =
      budgetValue;
  }

  const tags = [];

  if (dietaryPreference) {
    tags.push(
      dietaryPreference
    );
  }

  const results =
    await searchFood({
      query,
      restaurantId,
      dietaryTags:
        tags.length > 0
          ? tags
          : undefined,
      maxPrice:
        resolvedMaxPrice,
      minPrice:
        resolvedMinPrice,
      limit,
    });

  if (
    cuisine &&
    results.length > 0
  ) {
    const cuisineRegex =
      new RegExp(
        escapeRegex(
          String(cuisine).trim()
        ),
        "i"
      );

    return results.filter(
      (food) => {
        const restaurantName =
          food.restaurant
            ?.name || "";

        const foodDescription =
          food.description || "";

        return (
          cuisineRegex.test(
            restaurantName
          ) ||
          cuisineRegex.test(
            foodDescription
          )
        );
      }
    );
  }

  return results;
};

/*
|--------------------------------------------------------------------------
| Get Popular Foods
|--------------------------------------------------------------------------
*/

const getPopularFoods = async ({
  restaurantId,
  categoryId,
  limit = 10,
} = {}) => {
  const filter = {
    active: true,
  };

  if (restaurantId) {
    validateObjectId(
      restaurantId,
      "restaurant ID"
    );

    filter.restaurant =
      restaurantId;
  }

  if (categoryId) {
    validateObjectId(
      categoryId,
      "category ID"
    );

    filter.category =
      categoryId;
  }

  const foods =
    await Food.find(filter)
      .populate(
        "restaurant",
        "name slug images rating isActive isApproved"
      )
      .sort({
        "stats.orderCount": -1,
        "rating.average": -1,
        featured: -1,
      })
      .limit(
        normalizeLimit(limit)
      );

  return foods
    .filter(
      (food) =>
        isFoodAvailable(food) &&
        isRestaurantAvailable(
          food.restaurant
        )
    )
    .map(toSafeFood);
};

/*
|--------------------------------------------------------------------------
| Get Featured Foods
|--------------------------------------------------------------------------
*/

const getFeaturedFoods = async ({
  restaurantId,
  limit = 10,
} = {}) => {
  const filter = {
    active: true,
    featured: true,
  };

  if (restaurantId) {
    validateObjectId(
      restaurantId,
      "restaurant ID"
    );

    filter.restaurant =
      restaurantId;
  }

  const foods =
    await Food.find(filter)
      .populate(
        "restaurant",
        "name slug images rating isActive isApproved"
      )
      .sort({
        displayOrder: 1,
        "rating.average": -1,
      })
      .limit(
        normalizeLimit(limit)
      );

  return foods
    .filter(
      (food) =>
        isFoodAvailable(food) &&
        isRestaurantAvailable(
          food.restaurant
        )
    )
    .map(toSafeFood);
};

/*
|--------------------------------------------------------------------------
| Search Food By Restaurant
|--------------------------------------------------------------------------
*/

const searchFoodByRestaurant = async ({
  restaurantId,
  query,
  limit = 20,
} = {}) => {
  validateObjectId(
    restaurantId,
    "restaurant ID"
  );

  return searchFood({
    restaurantId,
    query,
    limit,
  });
};

/*
|--------------------------------------------------------------------------
| Search Food By Category
|--------------------------------------------------------------------------
*/

const searchFoodByCategory = async ({
  categoryId,
  query,
  limit = 20,
} = {}) => {
  validateObjectId(
    categoryId,
    "category ID"
  );

  return searchFood({
    categoryId,
    query,
    limit,
  });
};

module.exports = {
  validateObjectId,
  buildFoodSearchFilter,
  searchFood,
  searchFoodByName,
  getFoodById,
  searchFoodForAI,
  getPopularFoods,
  getFeaturedFoods,
  searchFoodByRestaurant,
  searchFoodByCategory,
};