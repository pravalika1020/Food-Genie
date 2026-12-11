const DeliveryPartner = require("../models/DeliveryPartner");

const deliveryOnly = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (req.user.role !== "delivery_partner") {
      return res.status(403).json({
        success: false,
        message: "Delivery partner access required.",
      });
    }

    const deliveryPartner = await DeliveryPartner.findOne({
      user: req.user._id,
      active: true,
    });

    if (!deliveryPartner) {
      return res.status(403).json({
        success: false,
        message: "Delivery partner profile not found or inactive.",
      });
    }

    if (!deliveryPartner.isApproved()) {
      return res.status(403).json({
        success: false,
        message: "Delivery partner approval is required.",
      });
    }

    req.deliveryPartner = deliveryPartner;
    req.deliveryPartnerId = deliveryPartner._id.toString();

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  deliveryOnly,
};