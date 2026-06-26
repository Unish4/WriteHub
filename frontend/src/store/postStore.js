import { create } from "zustand";
import api from "../api/axios";

const usePostStore = create((set, get) => ({
  posts: [],
  myPosts: [],
  currentPost: null,
  isLoading: false,
  error: null,

  fetchPosts: async (params = {}) => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.get("/posts", { params });

      set({
        posts: response.data || [],
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error.response?.data?.error || "Failed to fetch posts",
        isLoading: false,
      });
    }
  },

  fetchMyPosts: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.get("/posts/me");

      set({
        myPosts: response.data || [],
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error.response?.data?.error || "Failed to fetch your posts",
        isLoading: false,
      });
    }
  },

  fetchPost: async (id) => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.get(`/posts/${id}`);
      set({
        currentPost: response.data || null,
        isLoading: false,
      });

      return response.data || null;
    } catch (error) {
      set({
        error: error.response?.data?.error || "Failed to fetch post",
        isLoading: false,
      });
      throw error;
    }
  },

  createPost: async (postData) => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.post("/posts", postData);
      const newPost = response.data || null;

      set((state) => ({
        posts:
          newPost?.status === "published"
            ? [newPost, ...state.posts]
            : state.posts,

        myPosts: newPost ? [newPost, ...state.myPosts] : state.myPosts,
        isLoading: false,
      }));
      return newPost;
    } catch (error) {
      set({
        error: error.response?.data?.error || "Failed to create post",
        isLoading: false,
      });
      throw error;
    }
  },

  updatePost: async (id, postData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/posts/${id}`, postData);
      const updatedPost = response.data || null;

      set((state) => ({
        posts: state.posts.map((post) =>
          post._id === id ? updatedPost : post,
        ),

        myPosts: state.myPosts.map((post) =>
          post._id === id ? updatedPost : post,
        ),

        currentPost:
          state.currentPost?._id === id ? updatedPost : state.currentPost,
        isLoading: false,
      }));

      return updatedPost;
    } catch (error) {
      set({
        error: error.response?.data?.error || "Failed to update post",
        isLoading: false,
      });
      throw error;
    }
  },

  deletePost: async (id) => {
    set({ isLoading: true, error: null });

    try {
      await api.delete(`/posts/${id}`);

      set((state) => ({
        posts: state.posts.filter((post) => post._id !== id),
        myPosts: state.myPosts.filter((post) => post._id !== id),
        currentPost: state.currentPost?._id === id ? null : state.currentPost,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error.response?.data?.error || "Failed to delete post",
        isLoading: false,
      });
      throw error;
    }
  },

  likePost: async (id) => {
    try {
      const response = await api.post(`/posts/${id}/like`);

      // Axios interceptor already returns response.data, so response is the data
      const liked = response.liked;
      const likeCount = response.likeCount ?? response.likes?.length;
      if (typeof liked !== "boolean" || typeof likeCount !== "number") {
        throw new Error("Invalid like response");
      }
      const user = JSON.parse(localStorage.getItem("user") || "null");

      set((state) => {
        const updatePostLikes = (post) => {
          if (post._id !== id) return post;

          let updatedLikes = [...(post.likes || [])];

          if (liked) {
            updatedLikes.push(user?._id || "temp");
          } else {
            updatedLikes = updatedLikes.filter(
              (uid) => uid !== (user?._id || "temp"),
            );
          }

          return { ...post, likes: updatedLikes, likeCount };
        };

        return {
          posts: state.posts.map(updatePostLikes),
          myPosts: state.myPosts.map(updatePostLikes),
          currentPost:
            state.currentPost?._id === id
              ? updatePostLikes(state.currentPost)
              : state.currentPost,
        };
      });

      return { liked, likeCount };
    } catch (error) {
      console.error("Failed to like post:", error);
      throw error;
    }
  },

  clearError: () => set({ error: null }),

  clearCurrentPost: () => set({ currentPost: null }),

  setCurrentPost: (post) => set({ currentPost: post }),
}));

export default usePostStore;
