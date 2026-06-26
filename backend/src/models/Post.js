import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Post title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [200, "Title cannot exceed 200 characters"],
      index: true,
    },

    content: {
      type: String,
      required: [true, "Post content is required"],
      minlength: [10, "Content must be at least 10 characters"],
    },

    excerpt: {
      type: String,
      maxlength: [300, "Excerpt cannot exceed 300 characters"],
      trim: true,
    },

    coverImage: {
      url: {
        type: String,
        default: "",
      },
      publicId: {
        type: String,
        default: "",
      },
    },

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Post must have an author"],
      index: true,
    },

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    tags: {
      type: [String],
      default: [],
      set: function (tags) {
        if (!Array.isArray(tags)) return [];
        return [
          ...new Set(
            tags
              .map((tag) => tag.toLowerCase().trim())
              .filter((tag) => tag.length > 0),
          ),
        ];
      },
    },

    status: {
      type: String,
      enum: {
        values: ["draft", "published"],
        message: "{VALUE} is not a valid status. Use draft or published.",
      },
      default: "draft",
    },

    slug: {
      type: String,
      unique: true,
      sparse: true,
    },

    readingTime: {
      type: Number,
      default: 0,
    },

    viewCount: {
      type: Number,
      default: 0,
    },

    viewedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

postSchema.index({ status: 1, createdAt: -1 });
postSchema.index({ title: "text", content: "text", tags: "text" });

// PRE-SAVE MIDDLEWARE: Generate Slug
postSchema.virtual("likeCount").get(function () {
  return this.likes ? this.likes.length : 0;
});

postSchema.virtual("commentCount", {
  ref: "Comment",
  localField: "_id",
  foreignField: "post",
  count: true,
});

postSchema.pre("save", function () {
  if (
    this.status === "published" &&
    (this.isModified("title") || this.isModified("status") || !this.slug)
  ) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  }
  if (!this.excerpt && this.isModified("content")) {
    const plainText = this.content.replace(/<[^>]*>/g, "");
    this.excerpt = plainText.substring(0, 250).trim();
    if (plainText.length > 250) {
      this.excerpt += "...";
    }
  }

  if (this.isModified("content")) {
    const plainText = this.content.replace(/<[^>]*>/g, "");
    const wordCount = plainText.split(/\s+/).length;
    this.readingTime = Math.max(1, Math.ceil(wordCount / 200));
  }
});

// PRE-SAVE MIDDLEWARE: Ensure unique slugs
postSchema.pre("save", async function () {
  // Only check if slug was modified
  if (!this.isModified("slug") || !this.slug) {
    return;
  }

  try {
    const Post = mongoose.model("Post");
    let baseSlug = this.slug;
    let counter = 1;

    // Keep checking until we find a unique slug
    while (await Post.findOne({ slug: this.slug, _id: { $ne: this._id } })) {
      this.slug = `${baseSlug}-${counter}`;
      counter++;
    }
  } catch (error) {
    throw error;
  }
});

const Post = mongoose.model("Post", postSchema);
export default Post;
