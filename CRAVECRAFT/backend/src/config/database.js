const mongoose = require("mongoose");

const connectDatabase = async () => {
  try {
    const mongoUri =
      process.env.MONGODB_URI ||
      "mongodb://127.0.0.1:27017/cravecraft";

    if (!mongoUri) {
      throw new Error("MONGODB_URI is not configured.");
    }

    mongoose.set("strictQuery", true);

    await mongoose.connect(mongoUri);

    console.log("==========================================");
    console.log("        MONGODB CONNECTED");
    console.log("==========================================");
    console.log(`Database: ${mongoose.connection.name}`);
    console.log(`Host    : ${mongoose.connection.host}`);
    console.log("==========================================");

    return mongoose.connection;
  } catch (error) {
    console.error("MongoDB connection failed:");
    console.error(error.message);

    throw error;
  }
};

module.exports = connectDatabase;
module.exports.connectDatabase = connectDatabase;