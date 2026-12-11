const express = require("express");

const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const addressRoutes = require("./addressRoutes");
const restaurantRoutes = require("./restaurantRoutes");
const foodRoutes = require("./foodRoutes");
const categoryRoutes = require("./categoryRoutes");
const cartRoutes = require("./cartRoutes");
const orderRoutes = require("./orderRoutes");
const paymentRoutes = require("./paymentRoutes");
const couponRoutes = require("./couponRoutes");
const offerRoutes = require("./offerRoutes");
const reviewRoutes = require("./reviewRoutes");
const favoriteRoutes = require("./favoriteRoutes");
const deliveryRoutes = require("./deliveryRoutes");
const notificationRoutes = require("./notificationRoutes");
const aiRoutes = require("./aiRoutes");
const supportRoutes = require("./supportRoutes");
const adminRoutes = require("./adminRoutes");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Authentication
|--------------------------------------------------------------------------
*/

router.use("/auth", authRoutes);

/*
|--------------------------------------------------------------------------
| Customer
|--------------------------------------------------------------------------
*/

router.use("/users", userRoutes);
router.use("/addresses", addressRoutes);
router.use("/restaurants", restaurantRoutes);
router.use("/foods", foodRoutes);
router.use("/categories", categoryRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/payments", paymentRoutes);
router.use("/coupons", couponRoutes);
router.use("/offers", offerRoutes);
router.use("/reviews", reviewRoutes);
router.use("/favorites", favoriteRoutes);
router.use("/notifications", notificationRoutes);

/*
|--------------------------------------------------------------------------
| Delivery
|--------------------------------------------------------------------------
*/

router.use("/delivery", deliveryRoutes);

/*
|--------------------------------------------------------------------------
| AI
|--------------------------------------------------------------------------
*/

router.use("/ai", aiRoutes);

/*
|--------------------------------------------------------------------------
| Customer Support
|--------------------------------------------------------------------------
*/

router.use("/support", supportRoutes);

/*
|--------------------------------------------------------------------------
| Admin
|--------------------------------------------------------------------------
*/

router.use("/admin", adminRoutes);

module.exports = router;