import { useEffect } from "react";
import { Link } from "react-router-dom";
import { PenSquare, Loader2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import usePostStore from "../store/postStore";
import useAuthStore from "../store/authStore";
import PostCard from "../components/posts/PostCard";

export default function Home() {
  const { posts, isLoading, error, fetchPosts, deletePost } = usePostStore();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleDeletePost = async (id) => {
    try {
      await deletePost(id);
      toast.success("Post deleted successfully!");
    } catch (error) {
      console.error("Failed to delete:", error);
      toast.error("Failed to delete post.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Welcome to WriteHub
        </h1>
        <p className="text-xl text-gray-500 mb-8">
          Discover stories, thinking, and expertise from writers on any topic.
        </p>

        {isAuthenticated() ? (
          <div className="flex items-center justify-center gap-4">
            <Link
              to="/create-post"
              className="btn-primary inline-flex items-center gap-2"
            >
              <PenSquare className="w-4 h-4" />
              Start Writing
            </Link>
            <p className="text-gray-400 text-sm">
              Welcome back, {user?.name}! 👋
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-4">
            <Link to="/register" className="btn-primary">
              Get Started
            </Link>
            <Link to="/login" className="btn-secondary">
              Sign In
            </Link>
          </div>
        )}
      </div>

      {isLoading && (
        <div className="flex justify-center py-20">
          <div className="text-center">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-500">Loading posts...</p>
          </div>
        </div>
      )}

      {error && !isLoading && (
        <div className="text-center py-20">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-500 mb-4">{error}</p>
          <button onClick={() => fetchPosts()} className="btn-secondary">
            Try Again
          </button>
        </div>
      )}

      {!isLoading && !error && posts.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Latest Posts</h2>
            <span className="text-sm text-gray-500">
              {posts.length} post{posts.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                showActions={true}
                onDelete={handleDeletePost}
              />
            ))}
          </div>
        </>
      )}

      {!isLoading && !error && posts.length === 0 && (
        <div className="text-center py-20">
          <p className="text-6xl mb-4">📝</p>
          <h3 className="text-xl font-bold text-gray-700 mb-2">No posts yet</h3>
          <p className="text-gray-500 mb-6">
            Be the first to share your story!
          </p>
          {isAuthenticated() ? (
            <Link to="/create-post" className="btn-primary">
              Write Your First Post
            </Link>
          ) : (
            <Link to="/register" className="btn-primary">
              Join to Start Writing
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
