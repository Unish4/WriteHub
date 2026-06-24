import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { ENV } from "../config/env.js";

export const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.toLowerCase().startsWith("bearer")
    ) {
      // Extract the token part robustly (removing bearer and extra spaces)
      token = req.headers.authorization.replace(/^bearer\s+/i, "").trim();
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: "Not authorized. Please log in.",
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, ENV.JWT_SECRET);
    } catch (error) {
      console.error("JWT Verification failed:", error.message, "Token received:", token, "Secret length:", ENV.JWT_SECRET ? ENV.JWT_SECRET.length : 0);
      return res.status(401).json({
        success: false,
        error: "Invalid or expired token. Please log in again.",
      });
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "User no longer exists.",
      });
    }

    if (user.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        success: false,
        error: "Password changed recently. Please log in again.",
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: "Account deactivated. Contact support.",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Server Error",
    });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Role '${req.user.role}' is not authorized. Required: ${roles.join(", ")}`,
      });
    }
    next();
  };
};
