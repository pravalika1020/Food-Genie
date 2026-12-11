const express = require("express");

const {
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
} = require("../controllers/categoryController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const { restaurantOnly } = require("../middleware/restaurantMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Public Category Routes
|--------------------------------------------------------------------------
*/

// Get categories
router.get("/", getCategories);

// Get category tree
router.get("/tree", getCategoryTree);

// Get category by slug
router.get("/slug/:slug", getCategoryBySlug);

// Get category by ID
router.get("/:id", getCategoryById);

// Get subcategories
router.get("/:id/subcategories", getSubcategories);

// Get restaurant categories
router.get(
  "/restaurant/:restaurantId",
  getRestaurantCategories
);

/*
|--------------------------------------------------------------------------
| Category Management
|--------------------------------------------------------------------------
*/

// Create category
router.post(
  "/",
  protect,
  restaurantOnly,
  createCategory
);

// Update category
router.patch(
  "/:id",
  protect,
  restaurantOnly,
  updateCategory
);

// Delete category
router.delete(
  "/:id",
  protect,
  restaurantOnly,
  deleteCategory
);

// Update category active/inactive status
router.patch(
  "/:id/status",
  protect,
  restaurantOnly,
  updateCategoryStatus
);

// Update featured status
router.patch(
  "/:id/featured",
  protect,
  restaurantOnly,
  updateFeaturedStatus
);

// Reorder categories
router.patch(
  "/reorder",
  protect,
  restaurantOnly,
  reorderCategories
);

/*
|--------------------------------------------------------------------------
| Admin Routes
|--------------------------------------------------------------------------
*/

// Get all categories for admin
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAdminCategories
);

module.exports = router;