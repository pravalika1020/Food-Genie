const RestaurantOwner = require("../models/RestaurantOwner");
const Restaurant = require("../models/Restaurant");

const restaurantOnly = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const allowedRoles = [
      "restaurant",
      "restaurant_owner",
    ];

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Restaurant owner access required.",
      });
    }

    const owner = await RestaurantOwner.findOne({
      user: req.user._id,
      active: true,
    }).populate("restaurant");

    if (!owner) {
      return res.status(403).json({
        success: false,
        message: "Restaurant owner profile not found or inactive.",
      });
    }

    if (!owner.isApproved()) {
      return res.status(403).json({
        success: false,
        message: "Restaurant owner approval is required.",
      });
    }

    if (!owner.restaurant) {
      return res.status(403).json({
        success: false,
        message: "No restaurant is associated with this account.",
      });
    }

    const restaurant = owner.restaurant;

    if (
      restaurant instanceof Restaurant &&
      restaurant.isActive === false
    ) {
      return res.status(403).json({
        success: false,
        message: "Your restaurant is currently inactive.",
      });
    }

    req.restaurantOwner = owner;
    req.restaurant = restaurant;
    req.restaurantId = restaurant._id.toString();

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  restaurantOnly,
};