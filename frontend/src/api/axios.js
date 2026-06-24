import axios from "axios";
import toast from "react-hot-toast";

const api = axios.create({
  baseURL: "/api",

  // Wait 15 seconds before timing out
  timeout: 15000,

  // Default headers
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    // We stored it there after successful login/register
    const token = localStorage.getItem("token");

    // If token exists, attach it to the request header
    // The backend middleware reads this to authenticate
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    // Something went wrong BEFORE the request was sent
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => {
    // Request was successful (status 2xx)
    // Return just the data (strip axios wrapper)
    return response.data;
  },
  (error) => {
    // Request failed
    // Extract error message from response
    const message =
      error.response?.data?.error || error.message || "Something went wrong";

    // Handle specific status codes
    if (error.response?.status === 401) {
      // Unauthorized - user needs to login again
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Redirect to login (only if not already there)
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    toast.error(message);

    error.message = message;
    return Promise.reject(error);
  },
);

export default api;
