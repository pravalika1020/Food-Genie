const fs = require("fs");
const path = require("path");

/*
|--------------------------------------------------------------------------
| CraveCraft Logger
|--------------------------------------------------------------------------
|
| Lightweight application logger with:
| - timestamp
| - log levels
| - console output
| - optional file output
|
|--------------------------------------------------------------------------
*/

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const configuredLevel =
  process.env.LOG_LEVEL || "info";

const currentLevel =
  LOG_LEVELS[configuredLevel] ??
  LOG_LEVELS.info;

const LOG_DIRECTORY =
  process.env.LOG_DIRECTORY ||
  path.join(process.cwd(), "logs");

const ENABLE_FILE_LOGGING =
  process.env.ENABLE_FILE_LOGGING !== "false";

/*
|--------------------------------------------------------------------------
| Ensure Log Directory
|--------------------------------------------------------------------------
*/

const ensureLogDirectory = () => {
  if (!ENABLE_FILE_LOGGING) {
    return;
  }

  try {
    if (!fs.existsSync(LOG_DIRECTORY)) {
      fs.mkdirSync(LOG_DIRECTORY, {
        recursive: true,
      });
    }
  } catch (error) {
    console.error(
      "Failed to create log directory:",
      error.message
    );
  }
};

/*
|--------------------------------------------------------------------------
| Format Error
|--------------------------------------------------------------------------
*/

const serializeError = (error) => {
  if (!error) {
    return null;
  }

  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
      code: error.code,
    };
  }

  return error;
};

/*
|--------------------------------------------------------------------------
| Format Log Entry
|--------------------------------------------------------------------------
*/

const formatLogEntry = (
  level,
  message,
  metadata = null
) => {
  const entry = {
    timestamp:
      new Date().toISOString(),
    level,
    message,
  };

  if (
    metadata !== null &&
    metadata !== undefined
  ) {
    entry.metadata = metadata;
  }

  return entry;
};

/*
|--------------------------------------------------------------------------
| Write Log File
|--------------------------------------------------------------------------
*/

const writeToFile = (entry) => {
  if (!ENABLE_FILE_LOGGING) {
    return;
  }

  try {
    ensureLogDirectory();

    const date = new Date()
      .toISOString()
      .slice(0, 10);

    const filePath = path.join(
      LOG_DIRECTORY,
      `cravecraft-${date}.log`
    );

    fs.appendFileSync(
      filePath,
      `${JSON.stringify(entry)}\n`,
      "utf8"
    );
  } catch (error) {
    console.error(
      "Failed to write log file:",
      error.message
    );
  }
};

/*
|--------------------------------------------------------------------------
| Write Log
|--------------------------------------------------------------------------
*/

const log = (
  level,
  message,
  metadata = null
) => {
  if (
    LOG_LEVELS[level] >
    currentLevel
  ) {
    return;
  }

  const entry = formatLogEntry(
    level,
    message,
    metadata
  );

  const output =
    JSON.stringify(entry);

  switch (level) {
    case "error":
      console.error(output);
      break;

    case "warn":
      console.warn(output);
      break;

    case "debug":
      console.debug(output);
      break;

    default:
      console.info(output);
      break;
  }

  writeToFile(entry);
};

/*
|--------------------------------------------------------------------------
| Logger Methods
|--------------------------------------------------------------------------
*/

const info = (
  message,
  metadata = null
) => {
  log(
    "info",
    message,
    metadata
  );
};

const warn = (
  message,
  metadata = null
) => {
  log(
    "warn",
    message,
    metadata
  );
};

const error = (
  message,
  metadata = null
) => {
  log(
    "error",
    message,
    metadata
  );
};

const debug = (
  message,
  metadata = null
) => {
  log(
    "debug",
    message,
    metadata
  );
};

const logError = (
  message,
  error,
  metadata = null
) => {
  error(
    message,
    {
      ...metadata,
      error: serializeError(
        error
      ),
    }
  );
};

/*
|--------------------------------------------------------------------------
| HTTP Request Logger
|--------------------------------------------------------------------------
*/

const request = (req, res, durationMs) => {
  const metadata = {
    method: req.method,
    url: req.originalUrl,
    statusCode: res.statusCode,
    durationMs,
    userId: req.userId || null,
    ip:
      req.ip ||
      req.headers["x-forwarded-for"] ||
      null,
  };

  if (res.statusCode >= 500) {
    error(
      "HTTP request failed",
      metadata
    );
    return;
  }

  if (res.statusCode >= 400) {
    warn(
      "HTTP request returned client error",
      metadata
    );
    return;
  }

  info(
    "HTTP request completed",
    metadata
  );
};

/*
|--------------------------------------------------------------------------
| Startup / Shutdown Logging
|--------------------------------------------------------------------------
*/

const startup = (
  message,
  metadata = null
) => {
  info(
    `CraveCraft startup: ${message}`,
    metadata
  );
};

const shutdown = (
  message,
  metadata = null
) => {
  info(
    `CraveCraft shutdown: ${message}`,
    metadata
  );
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  log,
  info,
  warn,
  error,
  debug,
  logError,
  request,
  startup,
  shutdown,
  serializeError,
  LOG_LEVELS,
};