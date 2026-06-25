import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import PostForm from "../components/posts/PostForm";
import usePostStore from "../store/postStore";

export default function CreatePost() {
  const navigate = useNavigate();
  const { createPost, isLoading } = usePostStore();

  const handleCreatePost = async (postData) => {
    try {
      const newPost = await createPost(postData);

      if (postData.status === "draft") {
        toast.success("Post saved as draft!");
      } else {
        toast.success("Post published successfully! 🎉");
      }

      if (postData.status === "draft") {
        navigate("/edit-post/" + newPost._id);
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Failed to create post:", error);
      toast.error(error.response?.data?.error || "Failed to create post.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Create New Post
        </h1>
        <p className="text-gray-500">Share your thoughts with the world</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
        <PostForm
          onSubmit={handleCreatePost}
          isLoading={isLoading}
          submitLabel="Publish"
        />
      </div>
    </div>
  );
}
