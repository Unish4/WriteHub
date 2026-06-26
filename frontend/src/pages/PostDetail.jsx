import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  Eye,
  Clock,
  Share2,
  ArrowLeft,
  Edit3,
  Trash2,
  User,
  Loader2,
  AlertCircle,
  Tag,
} from "lucide-react";
import toast from "react-hot-toast";
import usePostStore from "../store/postStore";
import useAuthStore from "../store/authStore";
import CommentSection from "../components/posts/CommentSection";

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Read from postStore (Zustand)
  const { currentPost, isLoading, error, deletePost, likePost } =
    usePostStore();

  // Read from authStore (Zustand)
  const { user, isAuthenticated } = useAuthStore();

  const [pageLoading, setPageLoading] = useState(true);

  // Fetch post on mount / ID change
  useEffect(() => {
    const loadPost = async () => {
      setPageLoading(true);
      try {
        // Check if post exists in posts array or currentPost
        const store = usePostStore.getState();
        const postInPosts = store.posts.find((p) => p._id === id);
        if (!store.currentPost && postInPosts) {
          // Use post from posts array if available
          store.setCurrentPost(postInPosts);
        } else if (!store.currentPost || store.currentPost._id !== id) {
          // Only fetch if not already loaded
          await store.fetchPost(id);
        }
      } catch (err) {
        console.error("Failed to load post:", err);
      } finally {
        setPageLoading(false);
      }
    };

    loadPost();

    // Cleanup: clear current post when leaving page
    return () => {
      usePostStore.getState().clearCurrentPost();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Handle like/unlike
  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error("Please login to like posts");
      return;
    }
    try {
      await likePost(id);
      toast.success(isLiked ? "Post unliked" : "Post liked");
    } catch (error) {
      toast.error("Failed to like post");
    }
  };

  // Handle post deletion
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) {
      return;
    }

    try {
      await deletePost(id);
      toast.success("Post deleted successfully");
      navigate("/");
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  };

  // Check permissions
  const isAuthor = user?._id === currentPost?.author?._id;
  const isLiked = currentPost?.likes?.some(
    (like) => like === user?._id || like?._id === user?._id,
  );

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-500">Loading post...</p>
        </div>
      </div>
    );
  }

  if (error || !currentPost) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Post Not Found
          </h2>
          <p className="text-gray-500 mb-6">
            {error ||
              "The post you're looking for doesn't exist or has been removed."}
          </p>
          <Link to="/" className="btn-primary">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Back</span>
      </button>

      {currentPost.coverImage?.url ? (
        <div className="rounded-2xl overflow-hidden mb-8 shadow-lg">
          <img
            src={currentPost.coverImage.url}
            alt={currentPost.title}
            className="w-full aspect-video object-cover"
          />
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden mb-8 shadow-lg aspect-video bg-linear-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center">
          <span className="text-white text-6xl font-bold opacity-30">
            {currentPost.title?.charAt(0)?.toUpperCase() || "P"}
          </span>
        </div>
      )}

      <article className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10">
        <h1 className="text-4xl font-bold text-gray-900 mb-6 leading-tight">
          {currentPost.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 mb-8 pb-8 border-b border-gray-100">
          <div className="flex items-center gap-3">
            {currentPost.author?.avatar?.url ? (
              <img
                src={currentPost.author.avatar.url}
                alt={currentPost.author.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
              />
            ) : (
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>
            )}
            <div>
              <p className="font-semibold text-gray-900">
                {currentPost.author?.name || "Unknown"}
              </p>
              {currentPost.author?.bio && (
                <p className="text-sm text-gray-500 line-clamp-1">
                  {currentPost.author.bio}
                </p>
              )}
            </div>
          </div>

          <span className="text-gray-300">•</span>

          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>{currentPost.readingTime || 1} min read</span>
          </div>

          <span className="text-gray-300">•</span>

          <span className="text-sm text-gray-500">
            {formatDate(currentPost.createdAt)}
          </span>

          {isAuthor && (
            <div className="ml-auto flex items-center gap-2">
              <Link
                to={`/edit-post/${currentPost._id}`}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Edit3 className="w-4 h-4" />
                Edit
              </Link>
              <button
                onClick={handleDelete}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          )}
        </div>

        <div className="prose prose-lg max-w-none mb-8">
          {/* FIX: Added optional chaining to prevent crashes if content is undefined */}
          {currentPost.content?.includes("<") ? (
            <div dangerouslySetInnerHTML={{ __html: currentPost.content }} />
          ) : (
            currentPost.content?.split("\n").map((paragraph, idx) => (
              <p
                key={idx}
                className="mb-4 text-gray-700 leading-relaxed text-lg"
              >
                {paragraph}
              </p>
            ))
          )}
        </div>

        {currentPost.tags && currentPost.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8 pb-8 border-b border-gray-100">
            {currentPost.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full text-sm"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6 text-gray-500">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 transition-all ${
                isLiked
                  ? "text-red-500 hover:text-red-600"
                  : "text-gray-500 hover:text-red-500"
              }`}
            >
              <Heart
                className={`w-6 h-6 ${isLiked ? "fill-current" : ""}`}
              />
              <span className="font-medium">
                {currentPost.likeCount || currentPost.likes?.length || 0}
              </span>
            </button>

            <span className="flex items-center gap-1.5">
              <MessageCircle className="w-5 h-5" />
              <span className="font-medium text-gray-700">
                {currentPost.commentCount || 0}
              </span>
            </span>

            <span className="flex items-center gap-1.5">
              <Eye className="w-5 h-5" />
              <span className="font-medium text-gray-700">
                {currentPost.viewCount || 0}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast.success("Link copied to clipboard!");
              }}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition-all"
            >
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>
      </article>

      <div className="mt-8">
        <CommentSection
          postId={currentPost._id}
          postAuthorId={currentPost.author?._id}
        />
      </div>
    </div>
  );
}
