require("dotenv").config();

const app = require("./app");

const PORT = Number(process.env.PORT) || 5000;
const HOST = "127.0.0.1";

let server;
let isShuttingDown = false;

const startServer = () => {
  server = app.listen(PORT, HOST, () => {
    console.log("==========================================");
    console.log("        CRAVECRAFT BACKEND SERVER");
    console.log("==========================================");
    console.log(`Environment : ${process.env.NODE_ENV || "development"}`);
    console.log(`Server      : http://${HOST}:${PORT}`);
    console.log(`API         : http://${HOST}:${PORT}/api`);
    console.log("Status      : Listening");
    console.log("==========================================");
  });

  server.on("error", (error) => {
    console.error("Failed to start CraveCraft server:", error);

    if (error.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use.`);
    }

    if (error.code === "EACCES") {
      console.error(`Permission denied for port ${PORT}.`);
    }

    process.exitCode = 1;
  });
};

const shutdown = (signal) => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  console.log(`\n${signal} received. Shutting down server...`);

  if (!server || !server.listening) {
    console.log("Server is not listening.");
    process.exit(0);
    return;
  }

  server.close((error) => {
    if (error) {
      console.error("Error while closing server:", error);
      process.exitCode = 1;
      return;
    }

    console.log("CraveCraft server stopped.");
    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Promise Rejection:", error);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  shutdown("UNCAUGHT_EXCEPTION");
  process.exitCode = 1;
});

startServer();
