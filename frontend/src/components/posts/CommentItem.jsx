import { useState } from "react";
import { User, Edit3, Trash2, X, Check, Loader2 } from "lucide-react";
import useAuthStore from "../../store/authStore";

export default function CommentItem({
  comment,
  postAuthorId,
  onEdit,
  onDelete,
}) {
  const { user } = useAuthStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.text);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isCommentAuthor = user?._id === comment.author?._id;
  const isPostAuthor = user?._id === postAuthorId;
  const canDelete = isCommentAuthor || isPostAuthor;

  const handleSaveEdit = async () => {
    if (!editText.trim() || editText === comment.text) {
      setIsEditing(false);
      setEditText(comment.text);
      return;
    }

    setIsSubmitting(true);
    try {
      await onEdit(comment._id, editText.trim());
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to edit:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditText(comment.text);
  };

  const handleDelete = async () => {
    if (window.confirm("Delete this comment?")) {
      try {
        await onDelete(comment._id);
      } catch {
        // toast is already handled upstream
      }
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
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  };

  return (
    <div className="group py-4 px-2 rounded-lg hover:bg-gray-50 transition-colors">
      <div className="flex gap-3">
        <div className="shrink-0">
          {comment.author?.avatar?.url ? (
            <img
              src={comment.author.avatar.url}
              alt={comment.author.name}
              className="w-9 h-9 rounded-full object-cover"
            />
          ) : (
            <div className="w-9 h-9 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-sm text-gray-900">
              {comment.author?.name || "Unknown"}
            </span>
            <span className="text-xs text-gray-400">
              {formatDate(comment.createdAt)}
            </span>
            {comment.isEdited && (
              <span className="text-xs text-gray-400 italic">(edited)</span>
            )}

            {comment.author?._id === postAuthorId && (
              <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-medium">
                Author
              </span>
            )}
          </div>

          {isEditing ? (
            <div className="space-y-2">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                autoFocus
                disabled={isSubmitting}
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveEdit}
                  disabled={isSubmitting || !editText.trim()}
                  className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Check className="w-3 h-3" />
                  )}
                  Save
                </button>
                <button
                  onClick={handleCancelEdit}
                  disabled={isSubmitting}
                  className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-600 text-sm rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <X className="w-3 h-3" />
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="text-gray-700 text-sm leading-relaxed">
              {comment.text}
            </p>
          )}
        </div>

        {!isEditing && (
          <div className="shrink-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
            {isCommentAuthor && (
              <button
                onClick={() => {
                  setEditText(comment.text);
                  setIsEditing(true);
                }}
                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Edit comment"
                aria-label="Edit comment"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            )}
            {canDelete && (
              <button
                onClick={handleDelete}
                aria-label={
                  isPostAuthor && !isCommentAuthor
                    ? "Remove comment as post author"
                    : "Delete comment"
                }
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title={
                  isPostAuthor && !isCommentAuthor
                    ? "Remove as post author"
                    : "Delete comment"
                }
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
