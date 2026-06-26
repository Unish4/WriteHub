import { aj } from "../config/arcjet.js";

export const arcjetProtect = async (req, res, next) => {
  try {
    const decision = await aj.protect(req, { requested: 1 });

    // If Arcjet denies the request
    if (decision.isDenied()) {
      console.log("Arcjet denied request. Reason:", decision.reason);
      // Check if it's a rate limit
      if (decision.reason.isRateLimit()) {
        return res.status(429).json({
          success: false,
          error: "Too many requests. Please try again later.",
        });
      }

      // Check if it's a bot
      if (decision.reason.isBot()) {
        return res.status(403).json({
          success: false,
          error: "Bot traffic is not allowed.",
        });
      }

      // Default denial
      return res.status(403).json({
        success: false,
        error: "Access denied.",
      });
    }

    // Request allowed, proceed
    next();
  } catch (error) {
    console.error("Arcjet error:", error);
    next(); // Allow request if Arcjet fails (fail open)
  }
};
