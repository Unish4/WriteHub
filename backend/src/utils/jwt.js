import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";

export const generateToken = (userId) => {
  const payload = {
    id: userId,
  };

  const secret = ENV.JWT_SECRET;

  const options = {
    expiresIn: ENV.JWT_EXPIRE || "30d",
  };

  return jwt.sign(payload, secret, options);
};

export const verifyToken = (token) => {
  try {
    const secret = ENV.JWT_SECRET;
    return jwt.verify(token, secret);
  } catch (error) {
    throw new Error("Invalid token");
  }
};
