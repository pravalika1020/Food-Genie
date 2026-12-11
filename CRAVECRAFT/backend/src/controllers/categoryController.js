const Category = require("../models/Category");
const Restaurant = require("../models/Restaurant");

const getUserId = (req) => req.user?._id || req.user?.id;

const getPagination = (req) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(Number.parseInt(req.query.limit, 10) || 20, 1),
    100
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const normalizeSlug = (value) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
};

const getCategoryPayload = (body) => {
  const payload = {};

  const allowedFields = [
    "name",
    "slug",
    "description",
    "image",
    "icon",
    "parentCategory",
    "restaurant",
    "displayOrder",
    "order",
    "featured",
    "isFeatured",
    "active",
    "isActive",
    "tags",
    "keywords",
  ];

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }

  if (payload.name && !payload.slug) {
    payload.slug = normalizeSlug(payload.name);
  }

  if (payload.slug) {
    payload.slug = normalizeSlug(payload.slug);
  }

  if (payload.isFeatured !== undefined && payload.featured === undefined) {
    payload.featured = Boolean(payload.isFeatured);
  }

  if (payload.isActive !== undefined && payload.active === undefined) {
    payload.active = Boolean(payload.isActive);
  }

  if (payload.order !== undefined && payload.displayOrder === undefined) {
    payload.displayOrder = Number(payload.order);
  }

  delete payload.isFeatured;
  delete payload.isActive;
  delete payload.order;

  return payload;
};

const validateRestaurant = async (restaurantId) => {
  if (!restaurantId) {
    return null;
  }

  return Restaurant.findById(restaurantId).select(
    "_id name isActive approvalStatus"
  );
};

/**
 * GET /api/categories
 * Get categories available to customers.
 */
const getCategories = async (req, res, next) => {
  try {
    const {
      page,
      limit,
      skip,
    } = getPagination(req);

    const filter = {
      active: true,
    };

    if (req.query.restaurant) {
      filter.$or = [
        { restaurant: req.query.restaurant },
        { restaurant: null },
        { restaurant: { $exists: false } },
      ];
    }

    if (req.query.featured === "true") {
      filter.featured = true;
    }

    if (req.query.parentCategory === "root") {
      filter.parentCategory = null;
    } else if (req.query.parentCategory) {
      filter.parentCategory = req.query.parentCategory;
    }

    if (req.query.search) {
      const search = String(req.query.search).trim();

      if (search) {
        filter.$and = [
          {
            $or: [
              { name: { $regex: search, $options: "i" } },
              { description: { $regex: search, $options: "i" } },
              { tags: { $regex: search, $options: "i" } },
              { keywords: { $regex: search, $options: "i" } },
            ],
          },
        ];
      }
    }

    const [categories, total] = await Promise.all([
      Category.find(filter)
        .populate(
          "parentCategory",
          "name slug image icon displayOrder active"
        )
        .sort({
          displayOrder: 1,
          name: 1,
        })
        .skip(skip)
        .limit(limit),

      Category.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: categories.map((category) =>
        category.toSafeObject
          ? category.toSafeObject()
          : category
      ),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/categories/:id
 * Get one category.
 */
const getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      active: true,
    }).populate(
      "parentCategory",
      "name slug image icon displayOrder active"
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: category.toSafeObject
        ? category.toSafeObject()
        : category,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/categories/slug/:slug
 * Get category by slug.
 */
const getCategoryBySlug = async (req, res, next) => {
  try {
    const slug = normalizeSlug(req.params.slug);

    const category = await Category.findOne({
      slug,
      active: true,
    }).populate(
      "parentCategory",
      "name slug image icon displayOrder active"
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: category.toSafeObject
        ? category.toSafeObject()
        : category,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/categories/:id/subcategories
 * Get active child categories.
 */
const getSubcategories = async (req, res, next) => {
  try {
    const parentCategory = await Category.findOne({
      _id: req.params.id,
      active: true,
    });

    if (!parentCategory) {
      return res.status(404).json({
        success: false,
        message: "Parent category not found.",
      });
    }

    const categories = await Category.find({
      parentCategory: parentCategory._id,
      active: true,
    }).sort({
      displayOrder: 1,
      name: 1,
    });

    return res.status(200).json({
      success: true,
      data: categories.map((category) =>
        category.toSafeObject
          ? category.toSafeObject()
          : category
      ),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/categories/tree
 * Get the complete global category tree.
 */
const getCategoryTree = async (req, res, next) => {
  try {
    const categories = await Category.find({
      active: true,
    })
      .sort({
        displayOrder: 1,
        name: 1,
      })
      .lean();

    const categoryMap = new Map();
    const roots = [];

    for (const category of categories) {
      category.children = [];
      categoryMap.set(String(category._id), category);
    }

    for (const category of categories) {
      if (
        category.parentCategory &&
        categoryMap.has(String(category.parentCategory))
      ) {
        categoryMap
          .get(String(category.parentCategory))
          .children.push(category);
      } else {
        roots.push(category);
      }
    }

    return res.status(200).json({
      success: true,
      data: roots,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/categories/restaurant/:restaurantId
 * Get categories for a restaurant, including global categories.
 */
const getRestaurantCategories = async (req, res, next) => {
  try {
    const restaurantId = req.params.restaurantId;

    const restaurant = await validateRestaurant(restaurantId);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    const categories = await Category.find({
      active: true,
      $or: [
        { restaurant: restaurantId },
        { restaurant: null },
        { restaurant: { $exists: false } },
      ],
    }).sort({
      displayOrder: 1,
      name: 1,
    });

    return res.status(200).json({
      success: true,
      restaurant: {
        id: restaurant._id,
        name: restaurant.name,
      },
      data: categories.map((category) =>
        category.toSafeObject
          ? category.toSafeObject()
          : category
      ),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/categories
 * Create a category.
 * Intended for admin/authorized restaurant users.
 */
const createCategory = async (req, res, next) => {
  try {
    const payload = getCategoryPayload(req.body);

    if (!payload.name || !String(payload.name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    payload.name = String(payload.name).trim();

    if (!payload.slug) {
      payload.slug = normalizeSlug(payload.name);
    }

    if (!payload.slug) {
      return res.status(400).json({
        success: false,
        message: "A valid category slug could not be generated.",
      });
    }

    if (payload.restaurant) {
      const restaurant = await validateRestaurant(payload.restaurant);

      if (!restaurant) {
        return res.status(404).json({
          success: false,
          message: "Restaurant not found.",
        });
      }
    }

    if (payload.parentCategory) {
      const parent = await Category.findById(payload.parentCategory);

      if (!parent) {
        return res.status(404).json({
          success: false,
          message: "Parent category not found.",
        });
      }

      if (String(parent._id) === String(req.body.parentCategory)) {
        payload.parentCategory = parent._id;
      }
    }

    const existingFilter = {
      slug: payload.slug,
    };

    if (payload.restaurant) {
      existingFilter.restaurant = payload.restaurant;
    } else {
      existingFilter.$or = [
        { restaurant: null },
        { restaurant: { $exists: false } },
      ];
    }

    const existingCategory = await Category.findOne(existingFilter);

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "A category with this name or slug already exists.",
      });
    }

    const category = await Category.create(payload);

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: category.toSafeObject
        ? category.toSafeObject()
        : category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A category with this name or slug already exists.",
      });
    }

    next(error);
  }
};

/**
 * PATCH /api/categories/:id
 * Update a category.
 */
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const payload = getCategoryPayload(req.body);

    if (payload.name !== undefined) {
      payload.name = String(payload.name).trim();

      if (!payload.name) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty.",
        });
      }
    }

    if (payload.slug !== undefined) {
      payload.slug = normalizeSlug(payload.slug);

      if (!payload.slug) {
        return res.status(400).json({
          success: false,
          message: "Category slug cannot be empty.",
        });
      }
    }

    if (payload.restaurant !== undefined && payload.restaurant !== null) {
      const restaurant = await validateRestaurant(payload.restaurant);

      if (!restaurant) {
        return res.status(404).json({
          success: false,
          message: "Restaurant not found.",
        });
      }
    }

    if (payload.parentCategory !== undefined) {
      if (
        payload.parentCategory &&
        String(payload.parentCategory) === String(category._id)
      ) {
        return res.status(400).json({
          success: false,
          message: "A category cannot be its own parent.",
        });
      }

      if (payload.parentCategory) {
        const parent = await Category.findById(payload.parentCategory);

        if (!parent) {
          return res.status(404).json({
            success: false,
            message: "Parent category not found.",
          });
        }
      }
    }

    const updated = await Category.findByIdAndUpdate(
      req.params.id,
      {
        $set: payload,
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate(
      "parentCategory",
      "name slug image icon displayOrder active"
    );

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: updated.toSafeObject
        ? updated.toSafeObject()
        : updated,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A category with this name or slug already exists.",
      });
    }

    next(error);
  }
};

/**
 * DELETE /api/categories/:id
 * Soft-delete/deactivate a category.
 */
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const childCount = await Category.countDocuments({
      parentCategory: category._id,
      active: true,
    });

    if (childCount > 0) {
      return res.status(400).json({
        success: false,
        message:
          "This category contains active subcategories. Deactivate or move them first.",
        childCount,
      });
    }

    category.active = false;
    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category deactivated successfully.",
      data: category.toSafeObject
        ? category.toSafeObject()
        : category,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/categories/:id/status
 * Activate/deactivate a category.
 */
const updateCategoryStatus = async (req, res, next) => {
  try {
    const { active } = req.body;

    if (typeof active !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "The active field must be true or false.",
      });
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          active,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: active
        ? "Category activated successfully."
        : "Category deactivated successfully.",
      data: category.toSafeObject
        ? category.toSafeObject()
        : category,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/categories/:id/featured
 * Mark/unmark category as featured.
 */
const updateFeaturedStatus = async (req, res, next) => {
  try {
    const { featured } = req.body;

    if (typeof featured !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "The featured field must be true or false.",
      });
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          featured,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: featured
        ? "Category marked as featured."
        : "Category removed from featured categories.",
      data: category.toSafeObject
        ? category.toSafeObject()
        : category,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/categories/reorder
 * Reorder multiple categories.
 *
 * Expected body:
 * {
 *   "categories": [
 *     { "id": "...", "displayOrder": 1 },
 *     { "id": "...", "displayOrder": 2 }
 *   ]
 * }
 */
const reorderCategories = async (req, res, next) => {
  try {
    const { categories } = req.body;

    if (!Array.isArray(categories) || categories.length === 0) {
      return res.status(400).json({
        success: false,
        message: "categories must be a non-empty array.",
      });
    }

    const operations = [];

    for (const item of categories) {
      if (!item?.id) {
        continue;
      }

      const displayOrder = Number(item.displayOrder);

      if (!Number.isFinite(displayOrder)) {
        continue;
      }

      operations.push({
        updateOne: {
          filter: {
            _id: item.id,
          },
          update: {
            $set: {
              displayOrder,
            },
          },
        },
      });
    }

    if (operations.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid category ordering data was provided.",
      });
    }

    await Category.bulkWrite(operations);

    return res.status(200).json({
      success: true,
      message: "Categories reordered successfully.",
      updatedCount: operations.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/categories/admin
 * Admin category listing with filters.
 */
const getAdminCategories = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);

    const filter = {};

    if (req.query.active === "true") {
      filter.active = true;
    } else if (req.query.active === "false") {
      filter.active = false;
    }

    if (req.query.featured === "true") {
      filter.featured = true;
    } else if (req.query.featured === "false") {
      filter.featured = false;
    }

    if (req.query.restaurant) {
      filter.restaurant = req.query.restaurant;
    }

    if (req.query.search) {
      const search = String(req.query.search).trim();

      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: "i" } },
          { slug: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ];
      }
    }

    const [categories, total] = await Promise.all([
      Category.find(filter)
        .populate("restaurant", "name logo isOpen")
        .populate(
          "parentCategory",
          "name slug image icon displayOrder active"
        )
        .sort({
          displayOrder: 1,
          name: 1,
        })
        .skip(skip)
        .limit(limit),

      Category.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: categories.map((category) =>
        category.toSafeObject
          ? category.toSafeObject()
          : category
      ),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  getCategoryBySlug,
  getSubcategories,
  getCategoryTree,
  getRestaurantCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  updateCategoryStatus,
  updateFeaturedStatus,
  reorderCategories,
  getAdminCategories,
};