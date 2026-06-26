import { ENV } from "../config/env.js";

export const errorHandler = (err, req, res, next) => {
  console.error("Error:", err.message || err);

  let statusCode =
    err.statusCode ?? (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message || "Internal Server Error";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
  }

  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate value for ${field}: ${err.keyValue[field]}`;
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  res.status(statusCode).json({
    success: false,
    message: message,
    ...(ENV.NODE_ENV === "development" ? { stack: err.stack } : {}),
  });
};

export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  res.status(404);
  next(error);
};
