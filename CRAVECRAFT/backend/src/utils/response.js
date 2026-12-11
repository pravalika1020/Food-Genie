const sendSuccess = (
  res,
  {
    statusCode = 200,
    message = "Request successful.",
    data = null,
    meta = null,
  } = {}
) => {
  const response = {
    success: true,
    message,
  };

  if (data !== null && data !== undefined) {
    response.data = data;
  }

  if (meta !== null && meta !== undefined) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

const sendError = (
  res,
  {
    statusCode = 500,
    message = "Internal server error.",
    errors = null,
  } = {}
) => {
  const response = {
    success: false,
    message,
  };

  if (errors !== null && errors !== undefined) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

const sendCreated = (
  res,
  data,
  message = "Resource created successfully."
) => {
  return sendSuccess(res, {
    statusCode: 201,
    message,
    data,
  });
};

const sendUpdated = (
  res,
  data,
  message = "Resource updated successfully."
) => {
  return sendSuccess(res, {
    statusCode: 200,
    message,
    data,
  });
};

const sendDeleted = (
  res,
  message = "Resource deleted successfully."
) => {
  return sendSuccess(res, {
    statusCode: 200,
    message,
  });
};

const sendNotFound = (
  res,
  message = "Resource not found."
) => {
  return sendError(res, {
    statusCode: 404,
    message,
  });
};

const sendUnauthorized = (
  res,
  message = "Authentication required."
) => {
  return sendError(res, {
    statusCode: 401,
    message,
  });
};

const sendForbidden = (
  res,
  message = "You are not authorized to access this resource."
) => {
  return sendError(res, {
    statusCode: 403,
    message,
  });
};

const sendBadRequest = (
  res,
  message = "Invalid request.",
  errors = null
) => {
  return sendError(res, {
    statusCode: 400,
    message,
    errors,
  });
};

const sendConflict = (
  res,
  message = "Resource conflict."
) => {
  return sendError(res, {
    statusCode: 409,
    message,
  });
};

const sendValidationError = (
  res,
  errors,
  message = "Validation failed."
) => {
  return sendError(res, {
    statusCode: 400,
    message,
    errors,
  });
};

const sendServerError = (
  res,
  message = "Internal server error."
) => {
  return sendError(res, {
    statusCode: 500,
    message,
  });
};

const buildPaginationMeta = ({
  page = 1,
  limit = 20,
  total = 0,
} = {}) => {
  const currentPage = Math.max(
    1,
    Number(page) || 1
  );

  const pageSize = Math.max(
    1,
    Number(limit) || 20
  );

  const totalItems = Math.max(
    0,
    Number(total) || 0
  );

  const totalPages = Math.ceil(
    totalItems / pageSize
  );

  return {
    page: currentPage,
    limit: pageSize,
    total: totalItems,
    totalPages,
    hasNextPage:
      currentPage < totalPages,
    hasPreviousPage:
      currentPage > 1,
  };
};

module.exports = {
  sendSuccess,
  sendError,
  sendCreated,
  sendUpdated,
  sendDeleted,
  sendNotFound,
  sendUnauthorized,
  sendForbidden,
  sendBadRequest,
  sendConflict,
  sendValidationError,
  sendServerError,
  buildPaginationMeta,
};