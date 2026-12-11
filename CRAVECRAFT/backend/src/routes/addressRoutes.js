const express = require("express");

const {
  createAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} = require("../controllers/addressController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Address Routes
|--------------------------------------------------------------------------
*/

// Get all addresses for the logged-in user
router.get(
  "/",
  protect,
  getAddresses
);

// Create a new address
router.post(
  "/",
  protect,
  createAddress
);

// Get a specific address
router.get(
  "/:id",
  protect,
  getAddressById
);

// Update an address
router.patch(
  "/:id",
  protect,
  updateAddress
);

// Delete an address
router.delete(
  "/:id",
  protect,
  deleteAddress
);

// Set an address as default
router.patch(
  "/:id/default",
  protect,
  setDefaultAddress
);

module.exports = router;