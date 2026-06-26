import arcjet, { shield, detectBot, tokenBucket } from "@arcjet/node";
import { ENV } from "./env.js";

// Create Arcjet instance
export const aj = arcjet({
  key: ENV.ARCJET_KEY,
  characteristics: ["ip.src"], // Track by IP address

  rules: [
    // Shield: Basic protection against common attacks
    shield({
      mode: ENV.NODE_ENV === "development" ? "DRY_RUN" : "LIVE",
    }),

    // Detect and block automated bots
    detectBot({
      mode: "DRY_RUN",
      // Block all bots except search engines
      allow: ["CATEGORY:SEARCH_ENGINE"],
    }),

    // Rate limiting: Token bucket algorithm
    // Allows 100 requests per minute per IP
    tokenBucket({
      mode: "LIVE",
      refillRate: 100, // 100 tokens per interval
      interval: 60, // Interval in seconds (1 minute)
      capacity: 100, // Maximum tokens
    }),
  ],
});
