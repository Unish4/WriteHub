import express from "express";
import {
  getPosts,
  getMyPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  updatePostStatus,
  likePost,
} from "../controllers/postController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getPosts);

router.get("/me", protect, getMyPosts);

router.get("/:id", getPost);

// Create a new post
// POST /api/posts
router.post("/", protect, createPost);

// Update a post (owner only)
// PUT /api/posts/:id
router.put("/:id", protect, updatePost);

// Delete a post (owner only)
// DELETE /api/posts/:id
router.delete("/:id", protect, deletePost);

// Change post status (publish/unpublish)
// PATCH /api/posts/:id/status
router.patch("/:id/status", protect, updatePostStatus);

// Like/Unlike a post
// POST /api/posts/:id/like
router.post("/:id/like", protect, likePost);

export default router;
