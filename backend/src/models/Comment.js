import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, "Comment text is required"],
      trim: true,
      minlength: [1, "Comment cannot be empty"],
      maxlength: [400, "Comment cannot exceed 400 characters"],
    },

    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: [true, "Comment must belong to a post"],
      index: true,
    },

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Comment must have an author"],
      index: true,
    },

    isEdited: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Compound index for optimized querying and sorting
commentSchema.index({ post: 1, createdAt: -1 });

// FIXED: Removed 'next' parameter. Synchronous hooks do not need next() in modern Mongoose
commentSchema.pre("save", function () {
  if (!this.isNew && this.isModified("text")) {
    this.isEdited = true;
  }
});

// Static method to fetch paginated comments
commentSchema.statics.getByPost = function (postId, options = {}) {
  const { page = 1, limit = 10 } = options;

  return this.find({ post: postId })
    .populate("author", "name avatar") // Get author details
    .sort({ createdAt: -1 }) // Newest first
    .skip((page - 1) * limit) // Pagination
    .limit(limit);
};

// Static method to count comments on a post
commentSchema.statics.countByPost = function (postId) {
  return this.countDocuments({ post: postId });
};

const Comment = mongoose.model("Comment", commentSchema);

export default Comment;
