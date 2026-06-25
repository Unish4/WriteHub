import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import PostForm from "../components/posts/PostForm";
import usePostStore from "../store/postStore";
import useAuthStore from "../store/authStore";

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { currentPost, fetchPost, updatePost, isLoading } = usePostStore();
  const { user } = useAuthStore();

  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadPost = async () => {
      try {
        setError(null);
        setPageLoading(true);
        await fetchPost(id);
      } catch (err) {
        setError("Failed to load post");
      } finally {
        setPageLoading(false);
      }
    };
    loadPost();
  }, [id, fetchPost]);
  const handleUpdatePost = async (postData) => {
    try {
      await updatePost(id, postData);

      if (postData.status === "draft") {
        toast.success("Draft saved!");
      } else {
        toast.success("Post updated and published! 🎉");
      }

      navigate("/");
    } catch (error) {
      console.error("Failed to update post:", error);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-500">Loading post...</p>
        </div>
      </div>
    );
  }

  if (error || !currentPost) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-4">
            {error || "Post not found"}
          </p>
          <button
            onClick={() => navigate("/")}
            className="text-blue-600 hover:text-blue-700"
          >
            ← Go back home
          </button>
        </div>
      </div>
    );
  }

  if (currentPost.author?._id !== user?._id) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-4">
            You are not authorized to edit this post
          </p>
          <button
            onClick={() => navigate("/")}
            className="text-blue-600 hover:text-blue-700"
          >
            ← Go back home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Post</h1>
        <p className="text-gray-500">Update your post content</p>
        {currentPost.status === "draft" && (
          <span className="inline-block mt-2 px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium">
            Draft
          </span>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
        <PostForm
          initialData={currentPost}
          onSubmit={handleUpdatePost}
          isLoading={isLoading}
          submitLabel="Update & Publish"
        />
      </div>
    </div>
  );
}
