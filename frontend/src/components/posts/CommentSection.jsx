import { useState, useEffect } from "react";
import { Loader2, MessageCircle } from "lucide-react";
import toast from "react-hot-toast";
import CommentForm from "./CommentForm";
import CommentItem from "./CommentItem";
import useAuthStore from "../../store/authStore";
import api from "../../api/axios";

export default function CommentSection({ postId, postAuthorId }) {
  const { user, isAuthenticated } = useAuthStore();
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchComments = async () => {
    try {
      const response = await api.get(`/posts/${postId}/comments`);
      // Backend returns { success: true, data: comments, ... }
      // Axios interceptor returns response.data, so response is the backend response
      const comments = response.data || [];
      setComments(Array.isArray(comments) ? comments : []);
    } catch (error) {
      console.error("Failed to fetch comments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const handleSubmitComment = async (text) => {
    try {
      const response = await api.post(`/posts/${postId}/comments`, { text });
      const newComment = response.data || null;
      if (newComment) {
        setComments((prev) => [newComment, ...prev]);
        toast.success("Comment added successfully");
      }
    } catch (error) {
      console.error("Failed to add comment:", error);
      toast.error("Failed to add comment");
      throw error;
    }
  };

  const handleEditComment = async (commentId, text) => {
    try {
      const response = await api.put(`/comments/${commentId}`, {
        text,
      });
      const updatedComment = response.data || null;
      if (updatedComment) {
        setComments((prev) =>
          prev.map((comment) =>
            comment._id === commentId ? updatedComment : comment,
          ),
        );
        toast.success("Comment updated successfully");
      }
    } catch (error) {
      console.error("Failed to edit comment:", error);
      toast.error("Failed to edit comment");
      throw error;
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) =>
        prev.filter((comment) => comment._id !== commentId),
      );
      toast.success("Comment deleted successfully");
    } catch (error) {
      console.error("Failed to delete comment:", error);
      toast.error("Failed to delete comment");
      throw error;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <MessageCircle className="w-5 h-5" />
        Comments ({comments.length})
      </h3>

      {isAuthenticated && <CommentForm onSubmit={handleSubmitComment} />}

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
      ) : comments.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          No comments yet. Be the first to comment!
        </p>
      ) : (
        <div className="space-y-1">
          {comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              postAuthorId={postAuthorId}
              onEdit={handleEditComment}
              onDelete={handleDeleteComment}
            />
          ))}
        </div>
      )}
    </div>
  );
}
