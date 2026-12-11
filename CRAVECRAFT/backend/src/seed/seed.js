require("dotenv").config();

const mongoose = require("mongoose");

const connectDatabase = require("../config/database");

const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const RestaurantOwner = require("../models/RestaurantOwner");
const Food = require("../models/Food");
const Category = require("../models/Category");

const { createAdminSeed } = require("./admin");
const categories = require("./categories");
const restaurants = require("./restaurants");
const foods = require("./foods");

/*
|--------------------------------------------------------------------------
| Seed Database
|--------------------------------------------------------------------------
*/

const seedDatabase = async () => {
  try {
    console.log("==========================================");
    console.log("        CRAVECRAFT DATABASE SEED");
    console.log("==========================================");

    /*
    |--------------------------------------------------------------------------
    | Connect MongoDB
    |--------------------------------------------------------------------------
    */

    await connectDatabase();

    /*
    |--------------------------------------------------------------------------
    | Clear Existing Seed Data
    |--------------------------------------------------------------------------
    */

    console.log("Clearing existing seed data...");

    await Food.deleteMany({});
    await RestaurantOwner.deleteMany({});
    await Restaurant.deleteMany({});
    await Category.deleteMany({});

    /*
    |--------------------------------------------------------------------------
    | Create Categories
    |--------------------------------------------------------------------------
    */

    console.log("Creating categories...");

    const createdCategories =
      await Category.insertMany(categories);

    const categoryMap = new Map(
      createdCategories.map((category) => [
        category.slug,
        category._id,
      ])
    );

    console.log(
      `Created ${createdCategories.length} categories.`
    );

    /*
    |--------------------------------------------------------------------------
    | Create Admin User
    |--------------------------------------------------------------------------
    */

    console.log("Creating admin user...");

    const adminData = await createAdminSeed();

    let adminUser = await User.findOne({
      email: adminData.email,
    }).select("+password");

    if (adminUser) {
      adminUser.name = adminData.name;
      adminUser.phone = adminData.phone;
      adminUser.password = adminData.password;
      adminUser.role = adminData.role;
      adminUser.isActive = adminData.isActive;
      adminUser.isVerified = adminData.isVerified;

      await adminUser.save();

      console.log(
        `Admin user updated: ${adminData.email}`
      );
    } else {
      adminUser = await User.create(adminData);

      console.log(
        `Admin user created: ${adminData.email}`
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Create Restaurant Owner Users
    |--------------------------------------------------------------------------
    */

    console.log(
      "Creating restaurant owner users..."
    );

    const restaurantOwnerUsers = [];

    for (
      let index = 0;
      index < restaurants.length;
      index++
    ) {
      const restaurant = restaurants[index];

      const ownerEmail =
        `owner+${restaurant.slug}@cravecraft.com`;

      const ownerPhone =
        `90000${String(
          10000 + index
        ).padStart(5, "0")}`;

      let ownerUser = await User.findOne({
        email: ownerEmail,
      }).select("+password");

      if (ownerUser) {
        ownerUser.name =
          `${restaurant.name} Owner`;

        ownerUser.phone = ownerPhone;

        ownerUser.password =
          process.env.SEED_ADMIN_PASSWORD ||
          "Admin@12345";

        ownerUser.role = "restaurant_owner";
        ownerUser.isActive = true;
        ownerUser.isVerified = true;

        await ownerUser.save();

        console.log(
          `Owner user updated: ${ownerEmail}`
        );
      } else {
        ownerUser = await User.create({
          name: `${restaurant.name} Owner`,

          email: ownerEmail,

          phone: ownerPhone,

          password:
            process.env.SEED_ADMIN_PASSWORD ||
            "Admin@12345",

          role: "restaurant_owner",

          isActive: true,

          isVerified: true,
        });

        console.log(
          `Owner user created: ${ownerEmail}`
        );
      }

      restaurantOwnerUsers.push({
        restaurant,
        ownerUser,
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Create Restaurants
    |--------------------------------------------------------------------------
    */

    console.log("Creating restaurants...");

    const restaurantDocuments =
      restaurantOwnerUsers.map(
        ({ restaurant, ownerUser }) => ({
          /*
          |--------------------------------------------------------------------------
          | Basic Information
          |--------------------------------------------------------------------------
          */

          name: restaurant.name,

          slug: restaurant.slug,

          description:
            restaurant.description,

          /*
          |--------------------------------------------------------------------------
          | Restaurant Owner
          |--------------------------------------------------------------------------
          */

          owner: ownerUser._id,

          /*
          |--------------------------------------------------------------------------
          | Contact
          |--------------------------------------------------------------------------
          */

          phone: restaurant.phone,

          email: restaurant.email,

          /*
          |--------------------------------------------------------------------------
          | Address
          |--------------------------------------------------------------------------
          */

          address: {
            street:
              restaurant.address
                ?.addressLine1 || "",

            city:
              restaurant.address
                ?.city || "Hyderabad",

            state:
              restaurant.address
                ?.state || "Telangana",

            pincode:
              restaurant.address
                ?.postalCode || "",

            country:
              restaurant.address
                ?.country || "India",
          },

          /*
          |--------------------------------------------------------------------------
          | Location
          |--------------------------------------------------------------------------
          */

          location:
            restaurant.location,

          /*
          |--------------------------------------------------------------------------
          | Cuisine
          |--------------------------------------------------------------------------
          */

          cuisines:
            restaurant.cuisines || [],

          /*
          |--------------------------------------------------------------------------
          | Rating
          |--------------------------------------------------------------------------
          */

          rating: {
            average:
              Number(
                restaurant.rating
              ) || 0,

            count:
              Number(
                restaurant.reviewCount
              ) || 0,
          },

          /*
          |--------------------------------------------------------------------------
          | Delivery
          |--------------------------------------------------------------------------
          */

          delivery: {
            minimumOrderAmount:
              Number(
                restaurant.minimumOrderAmount
              ) || 99,

            estimatedDeliveryTime:
              Number(
                restaurant.averageDeliveryTime
              ) || 30,

            deliveryRadiusKm:
              Number(
                restaurant.deliveryRadius
              ) || 5,

            acceptsDelivery: true,
          },

          /*
          |--------------------------------------------------------------------------
          | Restaurant Status
          |--------------------------------------------------------------------------
          */

          isOpen:
            restaurant.isOpen !== undefined
              ? restaurant.isOpen
              : true,

          isAcceptingOrders: true,

          isActive:
            restaurant.isActive !== undefined
              ? restaurant.isActive
              : true,

          /*
          |--------------------------------------------------------------------------
          | Approval
          |--------------------------------------------------------------------------
          */

          approvalStatus:
            restaurant.isApproved
              ? "approved"
              : "pending",

          /*
          |--------------------------------------------------------------------------
          | Features
          |--------------------------------------------------------------------------
          */

          features: {
            pureVeg: false,

            hasParking: false,

            acceptsReservations: false,

            takeawayAvailable: true,
          },

          /*
          |--------------------------------------------------------------------------
          | Tags
          |--------------------------------------------------------------------------
          */

          tags: [
            ...(restaurant.cuisines || []),
            "cravecraft",
          ],
        })
      );

    const createdRestaurants =
      await Restaurant.insertMany(
        restaurantDocuments
      );

    console.log(
      `Created ${createdRestaurants.length} restaurants.`
    );

    /*
    |--------------------------------------------------------------------------
    | Create Restaurant Owner Records
    |--------------------------------------------------------------------------
    */

    console.log(
      "Creating restaurant owner records..."
    );

    for (
      let index = 0;
      index < createdRestaurants.length;
      index++
    ) {
      const restaurant =
        createdRestaurants[index];

      const ownerUser =
        restaurantOwnerUsers[index]
          .ownerUser;

      await RestaurantOwner.create({
        user: ownerUser._id,

        restaurant: restaurant._id,

        businessName: restaurant.name,

        isActive: true,
      });
    }

    console.log(
      "Restaurant owner records created."
    );

    /*
    |--------------------------------------------------------------------------
    | Create Foods
    |--------------------------------------------------------------------------
    */

    console.log("Creating foods...");

    const restaurantIds =
      createdRestaurants.map(
        (restaurant) =>
          restaurant._id
      );

    const categorySlugs = [
      "biryani",
      "pizza",
      "burgers",
      "south-indian",
      "north-indian",
      "chinese",
      "desserts",
      "beverages",
      "healthy-food",
      "fast-food",
    ];

    const foodDocuments =
      foods.map(
        (food, index) => {
          const categorySlug =
            categorySlugs[
              index %
                categorySlugs.length
            ];

          const restaurantIndex =
            index %
            restaurantIds.length;

          return {
            ...food,

            restaurant:
              restaurantIds[
                restaurantIndex
              ],

            category:
              categoryMap.get(
                categorySlug
              ),
          };
        }
      );

    const createdFoods =
      await Food.insertMany(
        foodDocuments
      );

    console.log(
      `Created ${createdFoods.length} foods.`
    );

    /*
    |--------------------------------------------------------------------------
    | Seed Completed
    |--------------------------------------------------------------------------
    */

    console.log("==========================================");
    console.log(
      "       DATABASE SEED COMPLETED"
    );
    console.log("==========================================");

    console.log(
      `Categories  : ${createdCategories.length}`
    );

    console.log(
      `Restaurants : ${createdRestaurants.length}`
    );

    console.log(
      `Foods       : ${createdFoods.length}`
    );

    console.log(
      `Admin       : ${adminData.email}`
    );

    console.log(
      `Admin Pass  : ${
        process.env.SEED_ADMIN_PASSWORD ||
        "Admin@12345"
      }`
    );

    console.log("==========================================");
  } catch (error) {
    console.error(
      "Database seed failed:",
      error
    );

    process.exitCode = 1;
  } finally {
    /*
    |--------------------------------------------------------------------------
    | Close MongoDB
    |--------------------------------------------------------------------------
    */

    if (
      mongoose.connection.readyState !== 0
    ) {
      await mongoose.connection.close();

      console.log(
        "MongoDB connection closed."
      );
    }
  }
};

/*
|--------------------------------------------------------------------------
| Start Seed
|--------------------------------------------------------------------------
*/

seedDatabase();