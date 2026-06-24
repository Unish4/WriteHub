

import { Link } from "react-router-dom";
import { PenSquare } from "lucide-react";
import useAuthStore from "../store/authStore";

export default function Home() {
  const { user, isAuthenticated } = useAuthStore();

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Welcome to WriteHub
        </h1>
        <p className="text-xl text-gray-500 mb-8">
          A place to share your stories with the world
        </p>

        {isAuthenticated() ? (
          /* ===== LOGGED IN STATE ===== */
          <div className="card max-w-lg mx-auto text-left">
            <h2 className="text-xl font-semibold mb-4">
              Welcome back, {user?.name}! 👋
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>✅ You are logged in successfully!</p>
              <p>📧 Email: {user?.email}</p>
              <p>👤 Role: {user?.role}</p>
            </div>
            <Link
              to="/create-post"
              className="btn-primary inline-flex items-center gap-2 mt-6"
            >
              <PenSquare className="w-4 h-4" />
              Write Your First Post
            </Link>
          </div>
        ) : (
          /* ===== LOGGED OUT STATE ===== */
          <div className="flex items-center justify-center gap-4">
            <Link to="/login" className="btn-secondary">
              Login
            </Link>
            <Link to="/register" className="btn-primary">
              Get Started
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
