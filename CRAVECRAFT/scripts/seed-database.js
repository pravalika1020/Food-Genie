const { execSync } = require("child_process");
const path = require("path");

const root = path.resolve(__dirname, "..");
const seedFile = path.join(root, "backend", "src", "seed", "seed.js");

console.log("Starting CraveCraft database seeding...\n");

try {
  execSync(`node "${seedFile}"`, {
    cwd: root,
    stdio: "inherit",
  });

  console.log("\n✓ Database seeding completed successfully.");
} catch (error) {
  console.error("\n✗ Database seeding failed.");
  process.exit(1);
}