import Comment from "../models/Comment.js";
import Post from "../models/Post.js";

export const getComments = async (req, res, next) => {
  try {
    const { postId } = req.params;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: "Post not found",
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const comments = await Comment.getByPost(postId, { page, limit });
    const total = await Comment.countByPost(postId);

    res.status(200).json({
      success: true,
      count: comments.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: comments,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        error: "Invalid post ID format",
      });
    }
    next(error);
  }
};

export const createComment = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        error: "Comment text is required",
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: "Post not found",
      });
    }

    if (post.status === "draft") {
      return res.status(400).json({
        success: false,
        error: "Cannot comment on draft posts",
      });
    }

    const comment = await Comment.create({
      text: text.trim(),
      post: postId,
      author: req.user._id,
    });

    await comment.populate("author", "name avatar");

    res.status(201).json({
      success: true,
      message: "Comment created successfully",
      data: comment,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        error: "Validation Error",
        messages,
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        error: "Invalid post ID format",
      });
    }
    next(error);
  }
};

export const updateComment = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        error: "Comment text is required",
      });
    }

    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        error: "Comment not found",
      });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: "You are not authorized to update this comment",
      });
    }

    comment.text = text.trim();
    comment.isEdited = true;
    await comment.save();

    await comment.populate("author", "name avatar");

    res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      data: comment,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        error: "Validation Error",
        messages,
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        error: "Invalid comment ID format",
      });
    }

    next(error);
  }
};

export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id).populate(
      "post",
      "author",
    );

    if (!comment) {
      return res.status(404).json({
        success: false,
        error: "Comment not found",
      });
    }

    const requesterId = req.user._id.toString();
    const isCommentAuthor = comment.author.toString() === requesterId;
    const isPostAuthor = comment.post?.author?.toString() === requesterId;
    const isAdmin = req.user.role === "admin";

    if (!isCommentAuthor && !isPostAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: "You are not authorized to delete this comment",
      });
    }

    await Comment.findByIdAndDelete(req.params.id);
    let message = "Comment deleted successfully";
    if (isPostAuthor && !isCommentAuthor) {
      message = "Comment removed by post author";
    } else if (isAdmin && !isCommentAuthor) {
      message = "Comment removed by admin";
    }

    res.status(200).json({
      success: true,
      message,
      data: {},
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        error: "Invalid comment ID format",
      });
    }
    next(error);
  }
};
