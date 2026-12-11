const mongoose = require("mongoose");

const User = require("../backend/src/models/User");
const Address = require("../backend/src/models/Address");
const Restaurant = require("../backend/src/models/Restaurant");
const RestaurantOwner = require("../backend/src/models/RestaurantOwner");
const Food = require("../backend/src/models/Food");
const Category = require("../backend/src/models/Category");
const Cart = require("../backend/src/models/Cart");
const Order = require("../backend/src/models/Order");
const OrderItem = require("../backend/src/models/OrderItem");
const Payment = require("../backend/src/models/Payment");
const Coupon = require("../backend/src/models/Coupon");
const Offer = require("../backend/src/models/Offer");
const Review = require("../backend/src/models/Review");
const Favorite = require("../backend/src/models/Favorite");
const DeliveryPartner = require("../backend/src/models/DeliveryPartner");
const Notification = require("../backend/src/models/Notification");
const AIConversation = require("../backend/src/models/AIConversation");
const SupportTicket = require("../backend/src/models/SupportTicket");

const createIndexes = async () => {
  const models = [
    User,
    Address,
    Restaurant,
    RestaurantOwner,
    Food,
    Category,
    Cart,
    Order,
    OrderItem,
    Payment,
    Coupon,
    Offer,
    Review,
    Favorite,
    DeliveryPartner,
    Notification,
    AIConversation,
    SupportTicket,
  ];

  console.log("Creating database indexes...");

  for (const model of models) {
    try {
      await model.createIndexes();
      console.log(`✓ ${model.modelName} indexes created`);
    } catch (error) {
      console.error(
        `✗ Failed to create indexes for ${model.modelName}:`,
        error.message
      );
    }
  }

  console.log("Database index creation completed.");
};

const connectAndCreateIndexes = async () => {
  const mongoUri =
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/cravecraft";

  try {
    await mongoose.connect(mongoUri);

    console.log("MongoDB connected.");

    await createIndexes();

    await mongoose.disconnect();

    console.log("MongoDB connection closed.");
    process.exit(0);
  } catch (error) {
    console.error(
      "Database index creation failed:",
      error.message
    );

    await mongoose.disconnect().catch(() => {});

    process.exit(1);
  }
};

if (require.main === module) {
  connectAndCreateIndexes();
}

module.exports = {
  createIndexes,
};