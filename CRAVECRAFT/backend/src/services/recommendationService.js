const mongoose = require("mongoose");

const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");
const Category = require("../models/Category");
const User = require("../models/User");

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const validateObjectId = (
  id,
  fieldName = "ID"
) => {
  if (
    !mongoose.Types.ObjectId.isValid(id)
  ) {
    throw new Error(
      `Invalid ${fieldName}.`
    );
  }

  return id;
};

const normalizeArray = (
  value
) => {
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

const calculateRatingScore = (
  rating
) => {
  const value =
    Number(rating) || 0;

  return Math.min(
    5,
    Math.max(0, value)
  ) / 5;
};

const calculateDiscountScore = (
  pricing
) => {
  if (!pricing) {
    return 0;
  }

  const original =
    Number(
      pricing.originalPrice ??
        pricing.basePrice ??
        pricing.finalPrice ??
        0
    );

  const finalPrice =
    Number(
      pricing.finalPrice ??
        pricing.basePrice ??
        0
    );

  if (
    original <= 0 ||
    finalPrice < 0
  ) {
    return 0;
  }

  const discount =
    Math.max(
      0,
      original - finalPrice
    );

  return Math.min(
    1,
    discount / original
  );
};

const calculatePreferenceScore = ({
  food,
  preferences = {},
} = {}) => {
  let score = 0;

  const foodTags =
    normalizeArray(
      food.dietaryTags
    );

  const preferredTags =
    normalizeArray(
      preferences.dietaryTags ||
        preferences.tags
    );

  const foodTypes =
    normalizeArray([
      food.foodType,
      ...(food.dietaryTags || []),
    ]);

  const preferredTypes =
    normalizeArray(
      preferences.foodTypes
    );

  for (const tag of preferredTags) {
    if (
      foodTags.includes(tag)
    ) {
      score += 0.2;
    }
  }

  for (const type of preferredTypes) {
    if (
      foodTypes.includes(type)
    ) {
      score += 0.2;
    }
  }

  return Math.min(
    1,
    score
  );
};

const calculateFoodScore = ({
  food,
  preferences = {},
} = {}) => {
  const ratingScore =
    calculateRatingScore(
      food.rating?.average
    );

  const discountScore =
    calculateDiscountScore(
      food.pricing
    );

  const preferenceScore =
    calculatePreferenceScore({
      food,
      preferences,
    });

  const popularityScore =
    Math.min(
      1,
      Number(
        food.stats?.orderCount || 0
      ) / 1000
    );

  const featuredScore =
    food.featured
      ? 0.1
      : 0;

  return (
    ratingScore * 0.35 +
    discountScore * 0.20 +
    preferenceScore * 0.25 +
    popularityScore * 0.10 +
    featuredScore
  );
};

const sanitizeFood = (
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

  return food.toObject
    ? food.toObject()
    : food;
};

const sanitizeRestaurant = (
  restaurant
) => {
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
| Get User Preferences
|--------------------------------------------------------------------------
*/

const getUserPreferences = async (
  userId
) => {
  if (!userId) {
    return {};
  }

  validateObjectId(
    userId,
    "user ID"
  );

  const user =
    await User.findById(
      userId
    ).select(
      "favoriteFoods dietaryPreferences"
    );

  if (!user) {
    return {};
  }

  return {
    favoriteFoods:
      user.favoriteFoods || [],

    ...(user.dietaryPreferences ||
      {}),
  };
};

/*
|--------------------------------------------------------------------------
| Personalized Food Recommendations
|--------------------------------------------------------------------------
*/

const getFoodRecommendations = async ({
  userId,
  restaurantId,
  categoryId,
  foodType,
  dietaryTags,
  search,
  limit = 10,
} = {}) => {
  const preferences =
    await getUserPreferences(
      userId
    );

  const filter = {
    active: true,
  };

  if (
    restaurantId
  ) {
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

  if (foodType) {
    filter.foodType =
      foodType;
  }

  const tags =
    normalizeArray(
      dietaryTags
    );

  if (tags.length > 0) {
    filter.dietaryTags = {
      $in: tags,
    };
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
        description:
          searchRegex,
      },
      {
        tags: searchRegex,
      },
      {
        dietaryTags:
          searchRegex,
      },
    ];
  }

  const foods =
    await Food.find(filter)
      .populate(
        "restaurant",
        "name slug images rating isActive isApproved isOpen isAcceptingOrders"
      )
      .limit(100);

  const availableFoods =
    foods.filter(
      (food) => {
        const restaurant =
          food.restaurant;

        if (
          restaurant &&
          (
            restaurant.isActive ===
              false ||
            restaurant.isApproved ===
              false
          )
        ) {
          return false;
        }

        if (
          typeof food.isOrderable ===
          "function"
        ) {
          return food.isOrderable();
        }

        return (
          food.active !== false
        );
      }
    );

  const scored =
    availableFoods
      .map((food) => ({
        food,
        score:
          calculateFoodScore({
            food,
            preferences,
          }),
      }))
      .sort(
        (a, b) =>
          b.score -
          a.score
      )
      .slice(
        0,
        Math.min(
          50,
          Number(limit) || 10
        )
      );

  return scored.map(
    ({ food, score }) => ({
      food:
        sanitizeFood(food),
      score:
        Number(
          score.toFixed(4)
        ),
      reasons:
        getRecommendationReasons(
          food,
          preferences
        ),
    })
  );
};

/*
|--------------------------------------------------------------------------
| Recommendation Reasons
|--------------------------------------------------------------------------
*/

const getRecommendationReasons = (
  food,
  preferences = {}
) => {
  const reasons = [];

  if (
    Number(
      food.rating?.average || 0
    ) >= 4
  ) {
    reasons.push(
      "Highly rated"
    );
  }

  if (
    calculateDiscountScore(
      food.pricing
    ) > 0
  ) {
    reasons.push(
      "Good discount"
    );
  }

  if (
    food.featured
  ) {
    reasons.push(
      "Featured on CraveCraft"
    );
  }

  const preferenceScore =
    calculatePreferenceScore({
      food,
      preferences,
    });

  if (
    preferenceScore > 0
  ) {
    reasons.push(
      "Matches your preferences"
    );
  }

  if (
    Number(
      food.stats?.orderCount || 0
    ) >= 100
  ) {
    reasons.push(
      "Popular choice"
    );
  }

  return reasons;
};

/*
|--------------------------------------------------------------------------
| Restaurant Recommendations
|--------------------------------------------------------------------------
*/

const getRestaurantRecommendations =
  async ({
    userId,
    city,
    cuisine,
    tags,
    limit = 10,
  } = {}) => {
    const preferences =
      await getUserPreferences(
        userId
      );

    const filter = {
      isActive: true,
      isApproved: true,
    };

    if (city) {
      filter["address.city"] =
        new RegExp(
          String(city).trim(),
          "i"
        );
    }

    if (cuisine) {
      filter.cuisines = {
        $in: [
          String(cuisine)
            .trim()
            .toLowerCase(),
        ],
      };
    }

    const restaurantTags =
      normalizeArray(tags);

    if (
      restaurantTags.length >
      0
    ) {
      filter.tags = {
        $in: restaurantTags,
      };
    }

    const restaurants =
      await Restaurant.find(
        filter
      )
        .limit(100);

    const scored =
      restaurants
        .map(
          (restaurant) => {
            const ratingScore =
              calculateRatingScore(
                restaurant.rating
                  ?.average
              );

            const popularityScore =
              Math.min(
                1,
                Number(
                  restaurant.stats
                    ?.orderCount || 0
                ) / 5000
              );

            const featuredScore =
              restaurant.featured
                ? 0.1
                : 0;

            const offerScore =
              restaurant.offers
                ?.hasOffers
                ? 0.1
                : 0;

            return {
              restaurant,
              score:
                ratingScore * 0.5 +
                popularityScore *
                  0.3 +
                featuredScore +
                offerScore,
            };
          }
        )
        .sort(
          (a, b) =>
            b.score -
            a.score
        )
        .slice(
          0,
          Math.min(
            50,
            Number(limit) || 10
          )
        );

    return scored.map(
      ({
        restaurant,
        score,
      }) => ({
        restaurant:
          sanitizeRestaurant(
            restaurant
          ),
        score:
          Number(
            score.toFixed(4)
          ),
      })
    );
  };

/*
|--------------------------------------------------------------------------
| Similar Foods
|--------------------------------------------------------------------------
*/

const getSimilarFoods = async ({
  foodId,
  limit = 10,
} = {}) => {
  validateObjectId(
    foodId,
    "food ID"
  );

  const food =
    await Food.findById(
      foodId
    );

  if (!food) {
    throw new Error(
      "Food item not found."
    );
  }

  const orConditions = [];

  if (
    food.category
  ) {
    orConditions.push({
      category:
        food.category,
    });
  }

  if (
    food.restaurant
  ) {
    orConditions.push({
      restaurant:
        food.restaurant,
    });
  }

  if (
    Array.isArray(
      food.dietaryTags
    ) &&
    food.dietaryTags.length >
      0
  ) {
    orConditions.push({
      dietaryTags: {
        $in:
          food.dietaryTags,
      },
    });
  }

  if (
    Array.isArray(
      food.tags
    ) &&
    food.tags.length > 0
  ) {
    orConditions.push({
      tags: {
        $in:
          food.tags,
      },
    });
  }

  if (
    orConditions.length === 0
  ) {
    return [];
  }

  const similarFoods =
    await Food.find({
      _id: {
        $ne: food._id,
      },
      active: true,
      $or:
        orConditions,
    })
      .populate(
        "restaurant",
        "name slug images rating"
      )
      .limit(100);

  return similarFoods
    .map(
      (candidate) => ({
        food:
          sanitizeFood(
            candidate
          ),
        score:
          calculateFoodSimilarity(
            food,
            candidate
          ),
      })
    )
    .sort(
      (a, b) =>
        b.score -
        a.score
    )
    .slice(
      0,
      Math.min(
        50,
        Number(limit) || 10
      )
    );
};

/*
|--------------------------------------------------------------------------
| Food Similarity
|--------------------------------------------------------------------------
*/

const calculateFoodSimilarity = (
  source,
  candidate
) => {
  let score = 0;

  if (
    source.category &&
    candidate.category &&
    source.category.toString() ===
      candidate.category.toString()
  ) {
    score += 0.35;
  }

  if (
    source.restaurant &&
    candidate.restaurant &&
    source.restaurant.toString() ===
      candidate.restaurant.toString()
  ) {
    score += 0.15;
  }

  const sourceTags =
    new Set(
      normalizeArray(
        source.tags
      )
    );

  const candidateTags =
    normalizeArray(
      candidate.tags
    );

  for (const tag of candidateTags) {
    if (
      sourceTags.has(tag)
    ) {
      score += 0.08;
    }
  }

  const sourceDietary =
    new Set(
      normalizeArray(
        source.dietaryTags
      )
    );

  const candidateDietary =
    normalizeArray(
      candidate.dietaryTags
    );

  for (
    const tag of candidateDietary
  ) {
    if (
      sourceDietary.has(tag)
    ) {
      score += 0.08;
    }
  }

  if (
    source.foodType &&
    candidate.foodType &&
    String(
      source.foodType
    ).toLowerCase() ===
      String(
        candidate.foodType
      ).toLowerCase()
  ) {
    score += 0.15;
  }

  score +=
    calculateRatingScore(
      candidate.rating
        ?.average
    ) * 0.1;

  return Number(
    Math.min(
      1,
      score
    ).toFixed(4)
  );
};

/*
|--------------------------------------------------------------------------
| Category Recommendations
|--------------------------------------------------------------------------
*/

const getCategoryRecommendations =
  async ({
    restaurantId,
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

      filter.$or = [
        {
          restaurant:
            restaurantId,
        },
        {
          restaurant:
            null,
        },
      ];
    }

    return Category.find(filter)
      .sort({
        featured: -1,
        displayOrder: 1,
        name: 1,
      })
      .limit(
        Math.min(
          50,
          Number(limit) || 10
        )
      );
  };

/*
|--------------------------------------------------------------------------
| Personalized Homepage
|--------------------------------------------------------------------------
*/

const getHomepageRecommendations =
  async ({
    userId,
    limit = 10,
  } = {}) => {
    const [
      foods,
      restaurants,
      categories,
    ] = await Promise.all([
      getFoodRecommendations({
        userId,
        limit,
      }),

      getRestaurantRecommendations({
        userId,
        limit,
      }),

      getCategoryRecommendations({
        limit,
      }),
    ]);

    return {
      foods,
      restaurants,
      categories,
    };
  };

module.exports = {
  validateObjectId,
  getUserPreferences,
  getFoodRecommendations,
  getRecommendationReasons,
  getRestaurantRecommendations,
  getSimilarFoods,
  calculateFoodSimilarity,
  getCategoryRecommendations,
  getHomepageRecommendations,
};