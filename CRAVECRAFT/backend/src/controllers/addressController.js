const mongoose = require("mongoose");

const Address = require("../models/Address");

const sendResponse = (res, statusCode, success, message, data = null) => {
  const response = {
    success,
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

const getUserId = (req) => {
  return req.user?._id || req.user?.id || req.user?.userId || null;
};

const isValidObjectId = (value) => {
  return mongoose.Types.ObjectId.isValid(value);
};

const normalizePhone = (phone) => {
  if (!phone) {
    return "";
  }

  const digits = String(phone).replace(/\D/g, "");

  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }

  if (digits.length === 10) {
    return digits;
  }

  return "";
};

const isValidIndianPhone = (phone) => {
  return /^[6-9]\d{9}$/.test(phone);
};

const isValidIndianPincode = (pincode) => {
  return /^[1-9][0-9]{5}$/.test(String(pincode || "").trim());
};

const normalizeText = (value) => {
  if (value === undefined || value === null) {
    return undefined;
  }

  return String(value).trim();
};

const validateCoordinates = (location) => {
  if (!location) {
    return {
      valid: true,
      value: undefined,
    };
  }

  if (typeof location !== "object") {
    return {
      valid: false,
      message: "Location must be a GeoJSON object.",
    };
  }

  if (location.type !== "Point") {
    return {
      valid: false,
      message: 'Location type must be "Point".',
    };
  }

  if (
    !Array.isArray(location.coordinates) ||
    location.coordinates.length !== 2
  ) {
    return {
      valid: false,
      message:
        "Location coordinates must contain [longitude, latitude].",
    };
  }

  const longitude = Number(location.coordinates[0]);
  const latitude = Number(location.coordinates[1]);

  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
    return {
      valid: false,
      message: "Location coordinates must be valid numbers.",
    };
  }

  if (longitude < -180 || longitude > 180) {
    return {
      valid: false,
      message: "Longitude must be between -180 and 180.",
    };
  }

  if (latitude < -90 || latitude > 90) {
    return {
      valid: false,
      message: "Latitude must be between -90 and 90.",
    };
  }

  return {
    valid: true,
    value: {
      type: "Point",
      coordinates: [longitude, latitude],
    },
  };
};

const buildAddressData = (body = {}) => {
  const data = {};

  const allowedFields = [
    "addressType",
    "label",
    "recipientName",
    "recipientPhone",
    "house",
    "building",
    "street",
    "area",
    "landmark",
    "city",
    "state",
    "pincode",
    "country",
    "deliveryInstructions",
  ];

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      data[field] =
        field === "recipientPhone"
          ? normalizePhone(body[field])
          : normalizeText(body[field]);
    }
  }

  if (body.location !== undefined) {
    const locationValidation = validateCoordinates(body.location);

    if (!locationValidation.valid) {
      const error = new Error(locationValidation.message);
      error.statusCode = 400;
      throw error;
    }

    data.location = locationValidation.value;
  }

  if (body.isDefault !== undefined) {
    data.isDefault =
      body.isDefault === true ||
      body.isDefault === "true" ||
      body.isDefault === 1 ||
      body.isDefault === "1";
  }

  return data;
};

const validateAddressData = (data, { partial = false } = {}) => {
  const requiredFields = [
    "recipientName",
    "recipientPhone",
    "house",
    "street",
    "area",
    "city",
    "state",
    "pincode",
  ];

  if (!partial) {
    for (const field of requiredFields) {
      if (!data[field]) {
        return `${field} is required.`;
      }
    }
  }

  if (
    data.recipientPhone !== undefined &&
    !isValidIndianPhone(data.recipientPhone)
  ) {
    return "Please provide a valid 10-digit Indian mobile number.";
  }

  if (
    data.pincode !== undefined &&
    !isValidIndianPincode(data.pincode)
  ) {
    return "Please provide a valid 6-digit Indian pincode.";
  }

  if (data.country && data.country.length > 100) {
    return "Country name is too long.";
  }

  if (data.state && data.state.length > 100) {
    return "State name is too long.";
  }

  if (data.city && data.city.length > 100) {
    return "City name is too long.";
  }

  if (data.area && data.area.length > 150) {
    return "Area name is too long.";
  }

  if (data.street && data.street.length > 200) {
    return "Street name is too long.";
  }

  if (data.deliveryInstructions && data.deliveryInstructions.length > 500) {
    return "Delivery instructions cannot exceed 500 characters.";
  }

  return null;
};

const findOwnedAddress = async (addressId, userId) => {
  if (!isValidObjectId(addressId)) {
    return null;
  }

  return Address.findOne({
    _id: addressId,
    user: userId,
  });
};

/**
 * Create a new address.
 */
const createAddress = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    const data = buildAddressData(req.body);

    const validationError = validateAddressData(data);

    if (validationError) {
      return sendResponse(res, 400, false, validationError);
    }

    data.user = userId;

    /*
     * If this is the first address, automatically make it default.
     * Otherwise respect the requested isDefault value.
     */
    const existingAddressCount = await Address.countDocuments({
      user: userId,
      isActive: true,
    });

    if (existingAddressCount === 0) {
      data.isDefault = true;
    }

    /*
     * Remove default status from existing addresses before creating
     * a new default address.
     *
     * The partial unique index in Address.js remains the final
     * database-level protection.
     */
    if (data.isDefault === true) {
      await Address.updateMany(
        {
          user: userId,
          isDefault: true,
          isActive: true,
        },
        {
          $set: {
            isDefault: false,
          },
        }
      );
    }

    const address = await Address.create(data);

    return sendResponse(
      res,
      201,
      true,
      "Address created successfully.",
      {
        address: address.toSafeObject
          ? address.toSafeObject()
          : address.toObject(),
      }
    );
  } catch (error) {
    if (error?.code === 11000) {
      return sendResponse(
        res,
        409,
        false,
        "Unable to set this address as default because another default address already exists."
      );
    }

    return next(error);
  }
};

/**
 * Get all active addresses belonging to the authenticated user.
 */
const getAddresses = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    const addresses = await Address.find({
      user: userId,
      isActive: true,
    })
      .sort({
        isDefault: -1,
        createdAt: -1,
      })
      .lean();

    return sendResponse(
      res,
      200,
      true,
      "Addresses fetched successfully.",
      {
        addresses,
        count: addresses.length,
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Get one address belonging to the authenticated user.
 */
const getAddressById = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { addressId } = req.params;

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    if (!isValidObjectId(addressId)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid address ID."
      );
    }

    const address = await findOwnedAddress(addressId, userId);

    if (!address || !address.isActive) {
      return sendResponse(
        res,
        404,
        false,
        "Address not found."
      );
    }

    return sendResponse(
      res,
      200,
      true,
      "Address fetched successfully.",
      {
        address: address.toSafeObject
          ? address.toSafeObject()
          : address.toObject(),
      }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Update an existing address.
 */
const updateAddress = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { addressId } = req.params;

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    if (!isValidObjectId(addressId)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid address ID."
      );
    }

    const address = await findOwnedAddress(addressId, userId);

    if (!address || !address.isActive) {
      return sendResponse(
        res,
        404,
        false,
        "Address not found."
      );
    }

    const updates = buildAddressData(req.body);

    const validationError = validateAddressData(updates, {
      partial: true,
    });

    if (validationError) {
      return sendResponse(res, 400, false, validationError);
    }

    /*
     * Never allow the client to modify ownership.
     */
    delete updates.user;

    /*
     * If the client explicitly makes this address default,
     * clear the existing default first.
     */
    if (updates.isDefault === true) {
      await Address.updateMany(
        {
          user: userId,
          _id: { $ne: address._id },
          isDefault: true,
          isActive: true,
        },
        {
          $set: {
            isDefault: false,
          },
        }
      );
    }

    /*
     * If the current default address is being deactivated through
     * another mechanism, the setDefault endpoint can be used to
     * establish a replacement. We do not allow inactive addresses
     * to remain the user's default.
     */
    Object.assign(address, updates);

    await address.save();

    return sendResponse(
      res,
      200,
      true,
      "Address updated successfully.",
      {
        address: address.toSafeObject
          ? address.toSafeObject()
          : address.toObject(),
      }
    );
  } catch (error) {
    if (error?.code === 11000) {
      return sendResponse(
        res,
        409,
        false,
        "Unable to update the address because another default address already exists."
      );
    }

    return next(error);
  }
};

/**
 * Soft-delete an address.
 *
 * Addresses are not physically deleted because historical orders
 * may reference address snapshots and auditing may require the
 * original address record.
 */
const deleteAddress = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { addressId } = req.params;

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    if (!isValidObjectId(addressId)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid address ID."
      );
    }

    const address = await findOwnedAddress(addressId, userId);

    if (!address || !address.isActive) {
      return sendResponse(
        res,
        404,
        false,
        "Address not found."
      );
    }

    const wasDefault = address.isDefault;

    address.isActive = false;
    address.isDefault = false;

    await address.save();

    /*
     * If the deleted address was the default address, automatically
     * promote the most recently created active address.
     */
    if (wasDefault) {
      const replacement = await Address.findOne({
        user: userId,
        isActive: true,
        _id: { $ne: address._id },
      }).sort({
        createdAt: -1,
      });

      if (replacement) {
        try {
          replacement.isDefault = true;
          await replacement.save();
        } catch (error) {
          if (error?.code !== 11000) {
            throw error;
          }
        }
      }
    }

    return sendResponse(
      res,
      200,
      true,
      "Address deleted successfully."
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * Set an address as the user's default address.
 */
const setDefaultAddress = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { addressId } = req.params;

    if (!userId) {
      return sendResponse(
        res,
        401,
        false,
        "Authentication required."
      );
    }

    if (!isValidObjectId(addressId)) {
      return sendResponse(
        res,
        400,
        false,
        "Invalid address ID."
      );
    }

    const address = await findOwnedAddress(addressId, userId);

    if (!address || !address.isActive) {
      return sendResponse(
        res,
        404,
        false,
        "Address not found."
      );
    }

    /*
     * Clear the old default first.
     */
    await Address.updateMany(
      {
        user: userId,
        _id: { $ne: address._id },
        isDefault: true,
        isActive: true,
      },
      {
        $set: {
          isDefault: false,
        },
      }
    );

    address.isDefault = true;

    try {
      await address.save();
    } catch (error) {
      if (error?.code === 11000) {
        /*
         * Retry once after clearing any race-created default.
         */
        await Address.updateMany(
          {
            user: userId,
            _id: { $ne: address._id },
            isDefault: true,
            isActive: true,
          },
          {
            $set: {
              isDefault: false,
            },
          }
        );

        await address.save();
      } else {
        throw error;
      }
    }

    return sendResponse(
      res,
      200,
      true,
      "Default address updated successfully.",
      {
        address: address.toSafeObject
          ? address.toSafeObject()
          : address.toObject(),
      }
    );
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};