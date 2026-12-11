const mongoose = require("mongoose");

const Review = require("../models/Review");
const Order = require("../models/Order");
const Restaurant = require("../models/Restaurant");
const Food = require("../models/Food");

const getUserId = (req) =>
  req.user?._id || req.user?.id;

const isValidObjectId = (value) =>
  mongoose.Types.ObjectId.isValid(value);

const getPagination = (req) => {
  const page = Math.max(
    Number.parseInt(req.query.page, 10) || 1,
    1
  );

  const limit = Math.min(
    Math.max(
      Number.parseInt(req.query.limit, 10) || 10,
      1
    ),
    100
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const safeReview = (review) => {
  if (!review) return null;

  return typeof review.toSafeObject === "function"
    ? review.toSafeObject()
    : review;
};

const normalizeRating = (value) => {
  const rating = Number(value);

  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return null;
  }

  return rating;
};

const normalizeText = (value) =>
  String(value || "").trim();

/**
 * GET /api/reviews
 * Public review listing.
 */
const getReviews = async (
  req,
  res,
  next
) => {
  try {
    const {
      page,
      limit,
      skip,
    } = getPagination(req);

    const filter = {
      visibility: "public",
    };

    if (req.query.restaurantId) {
      if (
        !isValidObjectId(
          req.query.restaurantId
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid restaurant ID.",
        });
      }

      filter.restaurant =
        req.query.restaurantId;
    }

    if (req.query.foodId) {
      if (
        !isValidObjectId(
          req.query.foodId
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid food ID.",
        });
      }

      filter.food =
        req.query.foodId;
    }

    if (req.query.rating) {
      const rating = normalizeRating(
        req.query.rating
      );

      if (rating === null) {
        return res.status(400).json({
          success: false,
          message:
            "Rating must be an integer from 1 to 5.",
        });
      }

      filter.rating = rating;
    }

    if (
      req.query.verifiedPurchase ===
      "true"
    ) {
      filter.verifiedPurchase = true;
    }

    const sort =
      req.query.sort === "helpful"
        ? {
            helpfulCount: -1,
            createdAt: -1,
          }
        : {
            createdAt: -1,
          };

    const [
      reviews,
      total,
    ] = await Promise.all([
      Review.find(filter)
        .populate(
          "user",
          "name profileImage"
        )
        .populate(
          "restaurant",
          "name logo"
        )
        .populate(
          "food",
          "name images pricing"
        )
        .sort(sort)
        .skip(skip)
        .limit(limit),

      Review.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: reviews.map(
        safeReview
      ),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(
          total / limit
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reviews/:id
 */
const getReviewById = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const review =
      await Review.findById(
        req.params.id
      )
        .populate(
          "user",
          "name profileImage"
        )
        .populate(
          "restaurant",
          "name logo"
        )
        .populate(
          "food",
          "name images pricing"
        )
        .populate(
          "order",
          "orderNumber createdAt"
        );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    if (
      review.visibility !==
      "public"
    ) {
      const userId = getUserId(req);

      if (
        !userId ||
        String(
          review.user?._id ||
            review.user
        ) !== String(userId)
      ) {
        return res.status(404).json({
          success: false,
          message: "Review not found.",
        });
      }
    }

    return res.status(200).json({
      success: true,
      data: safeReview(review),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/restaurants/:restaurantId/reviews
 */
const getRestaurantReviews = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(
        req.params.restaurantId
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid restaurant ID.",
      });
    }

    const {
      page,
      limit,
      skip,
    } = getPagination(req);

    const filter = {
      restaurant:
        req.params.restaurantId,
      visibility: "public",
    };

    if (req.query.rating) {
      const rating = normalizeRating(
        req.query.rating
      );

      if (rating === null) {
        return res.status(400).json({
          success: false,
          message:
            "Rating must be an integer from 1 to 5.",
        });
      }

      filter.rating = rating;
    }

    const [
      reviews,
      total,
    ] = await Promise.all([
      Review.find(filter)
        .populate(
          "user",
          "name profileImage"
        )
        .populate(
          "food",
          "name images"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Review.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: reviews.map(
        safeReview
      ),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(
          total / limit
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/foods/:foodId/reviews
 */
const getFoodReviews = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(
        req.params.foodId
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID.",
      });
    }

    const {
      page,
      limit,
      skip,
    } = getPagination(req);

    const filter = {
      food: req.params.foodId,
      visibility: "public",
    };

    const [
      reviews,
      total,
    ] = await Promise.all([
      Review.find(filter)
        .populate(
          "user",
          "name profileImage"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Review.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: reviews.map(
        safeReview
      ),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(
          total / limit
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/reviews
 *
 * A review should be linked to a completed order.
 */
const createReview = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const {
      orderId,
      restaurantId,
      foodId,
      rating,
      title,
      comment,
      images,
      tags,
    } = req.body;

    if (
      !orderId ||
      !isValidObjectId(orderId)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Valid order ID is required.",
      });
    }

    const normalizedRating =
      normalizeRating(rating);

    if (normalizedRating === null) {
      return res.status(400).json({
        success: false,
        message:
          "Rating must be an integer from 1 to 5.",
      });
    }

    const order =
      await Order.findOne({
        _id: orderId,
        user: userId,
      });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const orderStatus =
      String(order.status || "")
        .toLowerCase();

    if (
      ![
        "delivered",
        "completed",
      ].includes(orderStatus)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A review can only be submitted after the order is completed.",
      });
    }

    if (
      typeof order.canBeReviewed ===
        "function" &&
      !order.canBeReviewed()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This order cannot be reviewed.",
      });
    }

    const restaurant =
      restaurantId ||
      order.restaurant;

    if (
      !restaurant ||
      !isValidObjectId(restaurant)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A valid restaurant is required.",
      });
    }

    const restaurantExists =
      await Restaurant.exists({
        _id: restaurant,
      });

    if (!restaurantExists) {
      return res.status(404).json({
        success: false,
        message:
          "Restaurant not found.",
      });
    }

    let food = foodId || null;

    if (food) {
      if (!isValidObjectId(food)) {
        return res.status(400).json({
          success: false,
          message: "Invalid food ID.",
        });
      }

      const foodExists =
        await Food.exists({
          _id: food,
          restaurant,
        });

      if (!foodExists) {
        return res.status(400).json({
          success: false,
          message:
            "The selected food does not belong to the restaurant.",
        });
      }
    }

    const reviewData = {
      user: userId,
      order: order._id,
      restaurant,
      food,
      rating: normalizedRating,
      title: normalizeText(title),
      comment: normalizeText(comment),
      images: Array.isArray(images)
        ? images
        : [],
      tags: Array.isArray(tags)
        ? tags
        : [],
      verifiedPurchase: true,
      visibility: "public",
    };

    const review =
      await Review.create(
        reviewData
      );

    return res.status(201).json({
      success: true,
      message:
        "Review submitted successfully.",
      data: safeReview(review),
    });
  } catch (error) {
    if (
      error.code === 11000
    ) {
      return res.status(409).json({
        success: false,
        message:
          "You have already reviewed this order.",
      });
    }

    next(error);
  }
};

/**
 * PATCH /api/reviews/:id
 */
const updateReview = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const review =
      await Review.findOne({
        _id: req.params.id,
        user: userId,
      });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    const allowedFields = [
      "rating",
      "title",
      "comment",
      "images",
      "tags",
    ];

    if (
      req.body.rating !==
      undefined
    ) {
      const rating =
        normalizeRating(
          req.body.rating
        );

      if (rating === null) {
        return res.status(400).json({
          success: false,
          message:
            "Rating must be an integer from 1 to 5.",
        });
      }

      review.rating = rating;
    }

    for (const field of allowedFields) {
      if (
        field === "rating"
      ) {
        continue;
      }

      if (
        req.body[field] !==
        undefined
      ) {
        if (
          ["images", "tags"].includes(
            field
          )
        ) {
          if (
            !Array.isArray(
              req.body[field]
            )
          ) {
            return res.status(400).json({
              success: false,
              message: `${field} must be an array.`,
            });
          }

          review[field] =
            req.body[field];
        } else {
          review[field] =
            normalizeText(
              req.body[field]
            );
        }
      }
    }

    review.updatedAt = new Date();

    await review.save();

    return res.status(200).json({
      success: true,
      message:
        "Review updated successfully.",
      data: safeReview(review),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/reviews/:id
 */
const deleteReview = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const review =
      await Review.findOne({
        _id: req.params.id,
        user: userId,
      });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    if (
      "isDeleted" in review
    ) {
      review.isDeleted = true;
      review.visibility = "hidden";
      await review.save();
    } else {
      await Review.deleteOne({
        _id: review._id,
        user: userId,
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Review deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/reviews/:id/helpful
 */
const markReviewHelpful = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const review =
      await Review.findById(
        req.params.id
      );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    if (
      review.visibility !==
      "public"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This review is not available for voting.",
      });
    }

    review.helpfulCount =
      Number(
        review.helpfulCount || 0
      ) + 1;

    await review.save();

    return res.status(200).json({
      success: true,
      message:
        "Review marked as helpful.",
      data: {
        helpfulCount:
          review.helpfulCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/reviews/:id/response
 *
 * Restaurant owner response.
 */
const respondToReview = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const response =
      normalizeText(
        req.body.response
      );

    if (!response) {
      return res.status(400).json({
        success: false,
        message:
          "Response text is required.",
      });
    }

    const review =
      await Review.findById(
        req.params.id
      );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    const owner =
      await require("../models/RestaurantOwner")
        .findOne({
          user: userId,
          restaurant:
            review.restaurant,
        });

    if (!owner) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to respond to this review.",
      });
    }

    review.restaurantResponse = {
      response,
      respondedAt: new Date(),
      respondedBy: userId,
    };

    await review.save();

    return res.status(200).json({
      success: true,
      message:
        "Restaurant response added successfully.",
      data: safeReview(review),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reviews/my
 */
const getMyReviews = async (
  req,
  res,
  next
) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const {
      page,
      limit,
      skip,
    } = getPagination(req);

    const filter = {
      user: userId,
    };

    const [
      reviews,
      total,
    ] = await Promise.all([
      Review.find(filter)
        .populate(
          "restaurant",
          "name logo"
        )
        .populate(
          "food",
          "name images"
        )
        .populate(
          "order",
          "orderNumber createdAt"
        )
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      Review.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: reviews.map(
        safeReview
      ),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(
          total / limit
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reviews/stats/:restaurantId
 */
const getRestaurantReviewStats = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(
        req.params.restaurantId
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid restaurant ID.",
      });
    }

    const result =
      await Review.aggregate([
        {
          $match: {
            restaurant:
              new mongoose.Types.ObjectId(
                req.params.restaurantId
              ),
            visibility: "public",
          },
        },
        {
          $group: {
            _id: "$rating",
            count: {
              $sum: 1,
            },
          },
        },
      ]);

    const distribution = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    let totalReviews = 0;
    let ratingSum = 0;

    for (const item of result) {
      const rating =
        Number(item._id);

      if (
        distribution[rating] !==
        undefined
      ) {
        distribution[rating] =
          item.count;
      }

      totalReviews +=
        item.count;

      ratingSum +=
        rating * item.count;
    }

    return res.status(200).json({
      success: true,
      data: {
        totalReviews,
        averageRating:
          totalReviews > 0
            ? Math.round(
                (ratingSum /
                  totalReviews) *
                  100
              ) / 100
            : 0,
        distribution,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/reviews/:id/moderation
 */
const moderateReview = async (
  req,
  res,
  next
) => {
  try {
    if (
      !isValidObjectId(req.params.id)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const {
      visibility,
      moderationStatus,
      moderationReason,
    } = req.body;

    const updates = {};

    if (visibility !== undefined) {
      updates.visibility =
        normalizeText(
          visibility
        ).toLowerCase();
    }

    if (
      moderationStatus !==
      undefined
    ) {
      updates.moderationStatus =
        normalizeText(
          moderationStatus
        ).toLowerCase();
    }

    if (
      moderationReason !==
      undefined
    ) {
      updates.moderationReason =
        normalizeText(
          moderationReason
        );
    }

    if (
      Object.keys(updates).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "At least one moderation field is required.",
      });
    }

    const review =
      await Review.findByIdAndUpdate(
        req.params.id,
        {
          $set: updates,
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Review moderation updated successfully.",
      data: safeReview(review),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReviews,
  getReviewById,
  getRestaurantReviews,
  getFoodReviews,
  createReview,
  updateReview,
  deleteReview,
  markReviewHelpful,
  respondToReview,
  getMyReviews,
  getRestaurantReviewStats,
  moderateReview,
};