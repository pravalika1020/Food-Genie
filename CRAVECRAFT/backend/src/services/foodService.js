const mongoose = require("mongoose");

const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");
const Category = require("../models/Category");

const validateObjectId = (
  id,
  fieldName = "ID"
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${fieldName}.`);
  }

  return id;
};

const normalizeText = (value) => {
  if (
    value === undefined ||
    value === null
  ) {
    return undefined;
  }

  return String(value).trim();
};

const normalizeSlug = (value) => {
  const text = normalizeText(value);

  if (!text) {
    return undefined;
  }

  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const sanitizeFood = (food) => {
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

/*
|--------------------------------------------------------------------------
| Get Food
|--------------------------------------------------------------------------
*/

const getFoodById = async (
  foodId
) => {
  validateObjectId(
    foodId,
    "food ID"
  );

  const food =
    await Food.findById(foodId)
      .populate(
        "restaurant",
        "name slug isActive isApproved"
      )
      .populate(
        "category",
        "name slug"
      );

  if (!food) {
    throw new Error(
      "Food item not found."
    );
  }

  return food;
};

/*
|--------------------------------------------------------------------------
| Check Food Availability
|--------------------------------------------------------------------------
*/

const isFoodOrderable = (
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
    food.restaurant &&
    food.restaurant.isActive ===
      false
  ) {
    return false;
  }

  if (
    food.restaurant &&
    food.restaurant.isApproved ===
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
| Calculate Food Price
|--------------------------------------------------------------------------
*/

const getFoodPricing = (
  food
) => {
  if (!food) {
    return {
      originalPrice: 0,
      basePrice: 0,
      finalPrice: 0,
      discountAmount: 0,
    };
  }

  const pricing =
    food.pricing || {};

  const originalPrice =
    Number(
      pricing.originalPrice ??
        pricing.basePrice ??
        pricing.finalPrice ??
        0
    );

  const basePrice =
    Number(
      pricing.basePrice ??
        originalPrice
    );

  const finalPrice =
    Number(
      pricing.finalPrice ??
        basePrice
    );

  const discountAmount =
    Math.max(
      0,
      originalPrice -
        finalPrice
    );

  return {
    originalPrice:
      Number.isFinite(
        originalPrice
      )
        ? originalPrice
        : 0,

    basePrice:
      Number.isFinite(basePrice)
        ? basePrice
        : 0,

    finalPrice:
      Number.isFinite(finalPrice)
        ? finalPrice
        : 0,

    discountAmount:
      Number.isFinite(
        discountAmount
      )
        ? discountAmount
        : 0,
  };
};

/*
|--------------------------------------------------------------------------
| Create Food
|--------------------------------------------------------------------------
*/

const createFood = async ({
  restaurantId,
  name,
  slug,
  description,
  category,
  subcategory,
  images,
  pricing,
  foodType,
  dietaryTags,
  allergens,
  availability,
  preparationTime,
  customization,
  portion,
  nutrition,
  rating,
  stats,
  tags,
  featured = false,
  displayOrder = 0,
} = {}) => {
  validateObjectId(
    restaurantId,
    "restaurant ID"
  );

  const restaurant =
    await Restaurant.findById(
      restaurantId
    );

  if (!restaurant) {
    throw new Error(
      "Restaurant not found."
    );
  }

  if (
    restaurant.isActive === false
  ) {
    throw new Error(
      "Restaurant is inactive."
    );
  }

  const normalizedName =
    normalizeText(name);

  if (!normalizedName) {
    throw new Error(
      "Food name is required."
    );
  }

  const normalizedSlug =
    normalizeSlug(
      slug || normalizedName
    );

  if (!normalizedSlug) {
    throw new Error(
      "A valid food slug is required."
    );
  }

  const existingFood =
    await Food.findOne({
      restaurant: restaurantId,
      slug: normalizedSlug,
    });

  if (existingFood) {
    throw new Error(
      "A food item with this slug already exists in this restaurant."
    );
  }

  let categoryId = category;

  if (categoryId) {
    if (
      mongoose.Types.ObjectId.isValid(
        categoryId
      )
    ) {
      const categoryDoc =
        await Category.findById(
          categoryId
        );

      if (!categoryDoc) {
        throw new Error(
          "Category not found."
        );
      }

      categoryId =
        categoryDoc._id;
    } else {
      const categoryDoc =
        await Category.findOne({
          slug:
            normalizeSlug(
              categoryId
            ),
        });

      if (!categoryDoc) {
        throw new Error(
          "Category not found."
        );
      }

      categoryId =
        categoryDoc._id;
    }
  }

  const food =
    await Food.create({
      restaurant:
        restaurant._id,
      name: normalizedName,
      slug: normalizedSlug,
      description:
        normalizeText(description),
      category: categoryId,
      subcategory,
      images,
      pricing,
      foodType,
      dietaryTags,
      allergens,
      availability,
      preparationTime,
      customization,
      portion,
      nutrition,
      rating,
      stats,
      tags,
      featured,
      displayOrder,
    });

  return food;
};

/*
|--------------------------------------------------------------------------
| Update Food
|--------------------------------------------------------------------------
*/

const updateFood = async (
  foodId,
  updates = {}
) => {
  const food =
    await getFoodById(
      foodId
    );

  const allowedFields = [
    "name",
    "slug",
    "description",
    "category",
    "subcategory",
    "images",
    "foodType",
    "dietaryTags",
    "allergens",
    "availability",
    "preparationTime",
    "customization",
    "portion",
    "nutrition",
    "tags",
    "displayOrder",
  ];

  for (const field of allowedFields) {
    if (
      Object.prototype.hasOwnProperty.call(
        updates,
        field
      )
    ) {
      food[field] =
        updates[field];
    }
  }

  if (updates.name !== undefined) {
    food.name =
      normalizeText(
        updates.name
      );
  }

  if (updates.slug !== undefined) {
    food.slug =
      normalizeSlug(
        updates.slug
      );
  }

  if (updates.category !== undefined) {
    if (
      !mongoose.Types.ObjectId.isValid(
        updates.category
      )
    ) {
      const category =
        await Category.findOne({
          slug:
            normalizeSlug(
              updates.category
            ),
        });

      if (!category) {
        throw new Error(
          "Category not found."
        );
      }

      food.category =
        category._id;
    } else {
      const category =
        await Category.findById(
          updates.category
        );

      if (!category) {
        throw new Error(
          "Category not found."
        );
      }

      food.category =
        category._id;
    }
  }

  await food.save();

  return food;
};

/*
|--------------------------------------------------------------------------
| Delete Food
|--------------------------------------------------------------------------
*/

const deleteFood = async (
  foodId
) => {
  const food =
    await getFoodById(
      foodId
    );

  await Food.deleteOne({
    _id: food._id,
  });

  return true;
};

/*
|--------------------------------------------------------------------------
| Update Availability
|--------------------------------------------------------------------------
*/

const updateFoodAvailability =
  async (
    foodId,
    isAvailable
  ) => {
    const food =
      await getFoodById(
        foodId
      );

    if (!food.availability) {
      food.availability = {};
    }

    food.availability.isAvailable =
      Boolean(isAvailable);

    await food.save();

    return food;
  };

/*
|--------------------------------------------------------------------------
| Update Featured Status
|--------------------------------------------------------------------------
*/

const updateFoodFeatured =
  async (
    foodId,
    featured
  ) => {
    const food =
      await getFoodById(
        foodId
      );

    food.featured =
      Boolean(featured);

    await food.save();

    return food;
  };

/*
|--------------------------------------------------------------------------
| Update Pricing
|--------------------------------------------------------------------------
|
| Pricing is intentionally restricted to base/original prices.
| Final customer pricing should eventually be calculated by
| pricingService + discountService.
|--------------------------------------------------------------------------
*/

const updateFoodPricing = async (
  foodId,
  updates = {}
) => {
  const food =
    await getFoodById(
      foodId
    );

  if (!food.pricing) {
    food.pricing = {};
  }

  if (
    updates.originalPrice !==
    undefined
  ) {
    const originalPrice =
      Number(
        updates.originalPrice
      );

    if (
      !Number.isFinite(
        originalPrice
      ) ||
      originalPrice < 0
    ) {
      throw new Error(
        "Invalid original price."
      );
    }

    food.pricing.originalPrice =
      originalPrice;
  }

  if (
    updates.basePrice !==
    undefined
  ) {
    const basePrice =
      Number(
        updates.basePrice
      );

    if (
      !Number.isFinite(
        basePrice
      ) ||
      basePrice < 0
    ) {
      throw new Error(
        "Invalid base price."
      );
    }

    food.pricing.basePrice =
      basePrice;
  }

  await food.save();

  return food;
};

/*
|--------------------------------------------------------------------------
| Get Restaurant Foods
|--------------------------------------------------------------------------
*/

const getRestaurantFoods = async ({
  restaurantId,
  page = 1,
  limit = 20,
  category,
  search,
  featured,
  activeOnly = true,
} = {}) => {
  validateObjectId(
    restaurantId,
    "restaurant ID"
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
    restaurant: restaurantId,
  };

  if (activeOnly) {
    filter.active = true;
    filter[
      "availability.isAvailable"
    ] = true;
  }

  if (featured !== undefined) {
    filter.featured =
      featured === true ||
      featured === "true";
  }

  if (category) {
    if (
      mongoose.Types.ObjectId.isValid(
        category
      )
    ) {
      filter.category =
        category;
    } else {
      const categoryDoc =
        await Category.findOne({
          slug:
            normalizeSlug(
              category
            ),
        });

      if (!categoryDoc) {
        return {
          foods: [],
          pagination: {
            page: currentPage,
            limit: pageSize,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
          },
        };
      }

      filter.category =
        categoryDoc._id;
    }
  }

  if (search) {
    const regex =
      new RegExp(
        String(search).trim(),
        "i"
      );

    filter.$or = [
      { name: regex },
      { description: regex },
      { tags: regex },
      { dietaryTags: regex },
      { keywords: regex },
    ];
  }

  const skip =
    (currentPage - 1) *
    pageSize;

  const [
    foods,
    total,
  ] = await Promise.all([
    Food.find(filter)
      .populate(
        "category",
        "name slug"
      )
      .sort({
        displayOrder: 1,
        createdAt: -1,
      })
      .skip(skip)
      .limit(pageSize),

    Food.countDocuments(filter),
  ]);

  return {
    foods,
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
| Search Foods
|--------------------------------------------------------------------------
*/

const searchFoods = async ({
  search,
  restaurantId,
  category,
  foodType,
  dietaryTag,
  page = 1,
  limit = 20,
} = {}) => {
  const query = String(
    search || ""
  ).trim();

  if (!query) {
    throw new Error(
      "Search query is required."
    );
  }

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
    active: true,
    "availability.isAvailable":
      true,
  };

  if (restaurantId) {
    validateObjectId(
      restaurantId,
      "restaurant ID"
    );

    filter.restaurant =
      restaurantId;
  }

  if (category) {
    if (
      mongoose.Types.ObjectId.isValid(
        category
      )
    ) {
      filter.category =
        category;
    } else {
      const categoryDoc =
        await Category.findOne({
          slug:
            normalizeSlug(
              category
            ),
        });

      if (!categoryDoc) {
        return {
          foods: [],
          pagination: {
            page: currentPage,
            limit: pageSize,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
          },
        };
      }

      filter.category =
        categoryDoc._id;
    }
  }

  if (foodType) {
    filter.foodType =
      foodType;
  }

  if (dietaryTag) {
    filter.dietaryTags =
      dietaryTag;
  }

  const regex =
    new RegExp(query, "i");

  filter.$or = [
    { name: regex },
    { description: regex },
    { tags: regex },
    { dietaryTags: regex },
    { keywords: regex },
  ];

  const skip =
    (currentPage - 1) *
    pageSize;

  const [
    foods,
    total,
  ] = await Promise.all([
    Food.find(filter)
      .populate(
        "restaurant",
        "name slug rating images"
      )
      .populate(
        "category",
        "name slug"
      )
      .sort({
        featured: -1,
        "rating.average": -1,
        createdAt: -1,
      })
      .skip(skip)
      .limit(pageSize),

    Food.countDocuments(filter),
  ]);

  return {
    foods,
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
| Get Featured Foods
|--------------------------------------------------------------------------
*/

const getFeaturedFoods = async ({
  limit = 20,
} = {}) => {
  const foods =
    await Food.find({
      active: true,
      featured: true,
      "availability.isAvailable":
        true,
    })
      .populate(
        "restaurant",
        "name slug rating images"
      )
      .sort({
        displayOrder: 1,
        "rating.average": -1,
      })
      .limit(
        Math.min(
          100,
          Math.max(
            1,
            Number(limit) || 20
          )
        )
      );

  return foods;
};

/*
|--------------------------------------------------------------------------
| Increment Order Count
|--------------------------------------------------------------------------
*/

const incrementOrderCount =
  async (
    foodId,
    quantity = 1
  ) => {
    validateObjectId(
      foodId,
      "food ID"
    );

    const normalizedQuantity =
      Number(quantity);

    if (
      !Number.isInteger(
        normalizedQuantity
      ) ||
      normalizedQuantity <= 0
    ) {
      throw new Error(
        "Quantity must be a positive integer."
      );
    }

    const food =
      await Food.findByIdAndUpdate(
        foodId,
        {
          $inc: {
            "stats.orderCount":
              normalizedQuantity,
          },
        },
        {
          new: true,
        }
      );

    if (!food) {
      throw new Error(
        "Food item not found."
      );
    }

    return food;
  };

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  validateObjectId,
  sanitizeFood,
  getFoodById,
  isFoodOrderable,
  getFoodPricing,
  createFood,
  updateFood,
  deleteFood,
  updateFoodAvailability,
  updateFoodFeatured,
  updateFoodPricing,
  getRestaurantFoods,
  searchFoods,
  getFeaturedFoods,
  incrementOrderCount,
};