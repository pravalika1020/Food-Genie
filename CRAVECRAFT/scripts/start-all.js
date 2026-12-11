const { spawn } = require("child_process");
const path = require("path");

const root = path.resolve(__dirname, "..");

const apps = [
  {
    name: "Backend",
    folder: "backend",
    command: "npm",
    args: ["start"],
  },
  {
    name: "Admin",
    folder: "admin",
    command: "npm",
    args: ["run", "dev"],
  },
  {
    name: "Restaurant",
    folder: "restaurant",
    command: "npm",
    args: ["run", "dev"],
  },
  {
    name: "Delivery",
    folder: "delivery",
    command: "npm",
    args: ["run", "dev"],
  },
];

console.log("Starting CraveCraft applications...\n");

const processes = [];

for (const app of apps) {
  const cwd = path.join(root, app.folder);

  console.log(`Starting ${app.name}...`);

  const process = spawn(app.command, app.args, {
    cwd,
    shell: true,
    stdio: "inherit",
  });

  processes.push(process);
}

console.log("\n✓ CraveCraft applications started.");
console.log("Press Ctrl+C to stop all applications.");

const shutdown = () => {
  console.log("\nStopping CraveCraft applications...");

  for (const process of processes) {
    if (!process.killed) {
      process.kill();
    }
  }

  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);