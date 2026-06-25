import { Link } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  Eye,
  Clock,
  Edit3,
  Trash2,
  User,
} from "lucide-react";
import usePostStore from "../../store/postStore";
import useAuthStore from "../../store/authStore";

export default function PostCard({ post, showActions = false, onDelete }) {
  const { user } = useAuthStore();
  const { likePost } = usePostStore();

  const isAuthor = user?._id === post.author?._id;
  const isLiked = post.likes?.includes(user?._id);

  const handleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    likePost(post._id);
  };

  const handleDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (window.confirm("Are you sure you want to delete this post?")) {
      onDelete?.(post._id);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <article className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-200 group">
      {post.coverImage?.url ? (
        <Link to={`/post/${post._id}`}>
          <div className="aspect-video bg-gray-100 overflow-hidden">
            <img
              src={post.coverImage.url}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </Link>
      ) : (
        <Link to={`/post/${post._id}`}>
          <div className="aspect-video bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-4xl font-bold opacity-50">
              {post.title?.charAt(0)?.toUpperCase() || "P"}
            </span>
          </div>
        </Link>
      )}

      <div className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {post.author?.avatar?.url ? (
              <img
                src={post.author.avatar.url}
                alt={post.author.name}
                className="w-6 h-6 rounded-full object-cover"
              />
            ) : (
              <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                <User className="w-3 h-3" />
              </div>
            )}
            <span className="text-sm text-gray-600 font-medium">
              {post.author?.name || "Unknown"}
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Clock className="w-3 h-3" />
            <span>{post.readingTime || 1} min read</span>
          </div>
        </div>

        <Link to={`/post/${post._id}`}>
          <h2 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 transition-colors">
            {post.title}
          </h2>
        </Link>

        {post.excerpt && (
          <p className="text-gray-500 text-sm mb-3 line-clamp-3">
            {post.excerpt}
          </p>
        )}

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {post.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full"
              >
                #{tag}
              </span>
            ))}
            {post.tags.length > 4 && (
              <span className="text-xs text-gray-400">
                +{post.tags.length - 4} more
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-gray-50">
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1 transition-colors ${
                isLiked
                  ? "text-red-500 hover:text-red-600"
                  : "hover:text-red-500"
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
              <span>{post.likeCount || post.likes?.length || 0}</span>
            </button>

            <span className="flex items-center gap-1">
              <MessageCircle className="w-4 h-4" />
              <span>{post.commentCount || 0}</span>
            </span>

            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              <span>{post.viewCount || 0}</span>
            </span>

            <span>{formatDate(post.createdAt)}</span>
          </div>

          {showActions && isAuthor && (
            <div className="flex items-center gap-1">
              <Link
                to={`/edit-post/${post._id}`}
                onClick={(e) => e.stopPropagation()}
                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Edit post"
              >
                <Edit3 className="w-4 h-4" />
              </Link>

              <button
                onClick={handleDelete}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete post"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {post.status === "draft" && (
          <div className="mt-2">
            <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium">
              Draft
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
