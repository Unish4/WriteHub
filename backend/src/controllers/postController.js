import Post from "../models/Post.js";

export const getPosts = async (req, res, next) => {
  try {
    const query = { status: "published" };

    if (req.query.tags) {
      query.tags = req.query.tags.toLowerCase();
    }

    if (req.query.author) {
      query.author = req.query.author;
    }

    const posts = await Post.find(query)
      .populate("author", "name author")
      .populate("commentCount")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

export const getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("author", "name avatar bio")
      .populate("likes", "name avatar")
      .populate("commentCount");

    if (!post) {
      return res.status(404).json({
        success: false,
        error: "Post not found",
      });
    }

    if (post.status === "draft") {
      if (!req.user || post.author._id.toString() !== req.user._id.toString()) {
        return res.status(404).json({
          success: false,
          error: "Post not found",
        });
      }
    }

    if (post.status === "published") {
      // Only increment view count if viewer is not the author and hasn't viewed before
      if (req.user && post.author._id.toString() !== req.user._id.toString()) {
        // Check if user has already viewed this post
        const hasViewed = post.viewedBy?.some(
          (userId) => userId.toString() === req.user._id.toString(),
        );

        if (!hasViewed) {
          // Add user to viewedBy and increment view count
          const updateResult = await Post.updateOne(
            { _id: post._id, viewedBy: { $ne: req.user._id } },
            {
              $inc: { viewCount: 1 },
              $addToSet: { viewedBy: req.user._id },
            },
          );
          if (updateResult.modifiedCount > 0) {
            post.viewCount += 1;
            post.viewedBy.push(req.user._id);
          }
        }
      } else if (!req.user) {
        // For non-authenticated users, we could use IP-based tracking
        // For now, we won't increment to avoid spam
        // Alternatively, you could implement session-based tracking
      }
    }

    res.status(200).json({
      success: true,
      data: post,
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

export const createPost = async (req, res, next) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        error: "Please provide title and content",
      });
    }

    const post = await Post.create({
      ...req.body,
      author: req.user._id,
      status: req.body.status ?? "draft",
    });

    await post.populate("author", "name avatar");

    res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: post,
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
    next(error);
  }
};

export const updatePost = async (req, res, next) => {
  try {
    let post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: "Post not found",
      });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: "You are not authorized to update this post",
      });
    }

    const { author, ...updateData } = req.body;

    post = await Post.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate("author", "name avatar");

    res.status(200).json({
      success: true,
      message: "Post updated successfully",
      data: post,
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

export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: "Post not found",
      });
    }

    if (
      post.author.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        error: "You are not authorized to delete this post",
      });
    }

    if (post.coverImage && post.coverImage.publicId) {
      try {
        const cloudinary = (await import("../config/cloudinary.js")).default;
        await cloudinary.uploader.destroy(post.coverImage.publicId);
        console.log(`Deleted cover image: ${post.coverImage.publicId}`);
      } catch (cloudinaryError) {
        console.error("Failed to delete cover image:", cloudinaryError);
      }
    }

    await Post.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Post deleted successfully",
      data: {},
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

export const updatePostStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !["draft", "published"].includes(status)) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid status: draft or published",
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: "Post not found",
      });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: "You are not authorized to update this post",
      });
    }

    post.status = status;
    await post.save();

    res.status(200).json({
      success: true,
      message: `Post ${status === "published" ? "published" : "unpublished"} successfully`,
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

export const likePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: "Post not found",
      });
    }

    const alreadyLiked = post.likes.includes(req.user._id);

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== req.user._id.toString(),
      );

      await post.save();
      res.status(200).json({
        success: true,
        message: "Post unliked",
        liked: false,
        likeCount: post.likes.length,
      });
    } else {
      post.likes.push(req.user._id);
      await post.save();

      res.status(200).json({
        success: true,
        message: "Post liked",
        liked: true,
        likeCount: post.likes.length,
      });
    }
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
