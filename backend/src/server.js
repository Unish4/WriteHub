import express from "express";
import cors from "cors";
import { ENV } from "./config/env.js";
import morgan from "morgan";
import helmet from "helmet";

//Import routes
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";

const app = express();
const PORT = ENV.PORT || 3000;

// Clean trailing newlines/whitespaces from URL
app.use((req, res, next) => {
  if (req.url) {
    const cleanUrl = req.url.replace(/(?:%0[aAdD]|[\r\n\s])+$/, "");
    if (cleanUrl !== req.url) {
      req.url = cleanUrl;
    }
  }
  next();
});

app.use(helmet());

if (ENV.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

//Middleware
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { connectDB } from "./config/db.js";
import { arcjetProtect } from "./middleware/arcjetMiddleware.js";

const allowedOrigins = ENV.CLIENT_URL
  ? ENV.CLIENT_URL.split(",")
  : ["http://localhost:5173"];

// Enable CORS for the client application, allowing credentials (cookies) to be sent
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (Postman, curl, mobile apps)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: Origin ${origin} not allowed`));
      }
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

//Arcjet Middleware
app.use(arcjetProtect);

//Home Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "WriteHub API",
    version: "1.0.0",
    endpoints: {
      auth: {
        register: "POST /api/auth/register",
        login: "POST /api/auth/login",
        profile: "GET /api/auth/me",
      },
      posts: {
        getAll: "GET /api/posts",
        getOne: "GET /api/posts/:id",
        getMyPosts: "GET /api/posts/me",
        create: "POST /api/posts",
        update: "PUT /api/posts/:id",
        delete: "DELETE /api/posts/:id",
        status: "PATCH /api/posts/:id/status",
        like: "POST /api/posts/:id/like",
      },
      comments: {
        getForPost: "GET /api/posts/:postId/comments",
        create: "POST /api/posts/:postId/comments",
        update: "PUT /api/comments/:id",
        delete: "DELETE /api/comments/:id",
      },
    },
  });
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "WriteHub API is healthy",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api", commentRoutes);

// 404 handler (must be after all valid routes)
app.use(notFound);

// Global error handler (must be last)
app.use(errorHandler);

const startServer = async () => {
  await connectDB(); // Connect DB before accepting requests
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();

export default app;
