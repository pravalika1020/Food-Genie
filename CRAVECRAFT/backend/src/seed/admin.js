const createAdminSeed = async () => {
  const password =
    process.env.SEED_ADMIN_PASSWORD || "Admin@12345";

  return {
    name: "CraveCraft Admin",

    email:
      process.env.SEED_ADMIN_EMAIL ||
      "admin@cravecraft.com",

    phone:
      process.env.SEED_ADMIN_PHONE ||
      "9999999999",

    password,

    role: "admin",

    isActive: true,

    isVerified: true,
  };
};

module.exports = {
  createAdminSeed,
};