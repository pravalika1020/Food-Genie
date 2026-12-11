const { execSync } = require("child_process");
const path = require("path");

const root = path.resolve(__dirname, "..");

const folders = [
  ".",
  "client",
  "backend",
  "admin",
  "restaurant",
  "delivery",
];

console.log("Installing CraveCraft dependencies...\n");

for (const folder of folders) {
  const location = path.join(root, folder);

  console.log(`Installing dependencies: ${folder}`);

  try {
    execSync("npm install", {
      cwd: location,
      stdio: "inherit",
    });

    console.log(`✓ ${folder} completed\n`);
  } catch (error) {
    console.error(`✗ Failed to install dependencies in ${folder}`);
    process.exit(1);
  }
}

console.log("All CraveCraft dependencies installed successfully.");