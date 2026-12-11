require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDatabase = require("../config/database");
const User = require("../models/User");

const resetAdmin = async () => {
  const email =
    process.env.SEED_ADMIN_EMAIL ||
    "admin@cravecraft.com";

  const password =
    process.env.SEED_ADMIN_PASSWORD ||
    "Admin@12345";

  try {
    console.log("==========================================");
    console.log("       CRAVECRAFT ADMIN PASSWORD RESET");
    console.log("==========================================");

    await connectDatabase();

    const passwordHash = await bcrypt.hash(
      password,
      12
    );

    const admin = await User.findOne({
      email: email.toLowerCase(),
    });

    if (admin) {
      admin.password = passwordHash;
      admin.role = "admin";
      admin.isActive = true;
      admin.isVerified = true;

      await admin.save();

      console.log("Admin account updated successfully.");
    } else {
      await User.create({
        name: "CraveCraft Admin",
        email: email.toLowerCase(),
        phone:
          process.env.SEED_ADMIN_PHONE ||
          "9999999999",
        password: passwordHash,
        role: "admin",
        isActive: true,
        isVerified: true,
      });

      console.log("Admin account created successfully.");
    }

    console.log("------------------------------------------");
    console.log(`Email    : ${email}`);
    console.log(`Password : ${password}`);
    console.log("Role     : admin");
    console.log("------------------------------------------");
    console.log("You can now log in to the Admin panel.");
    console.log("==========================================");
  } catch (error) {
    console.error(
      "Admin password reset failed:",
      error
    );

    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log("MongoDB connection closed.");
    }
  }
};

resetAdmin();