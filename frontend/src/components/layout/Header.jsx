import React, { use } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, PenSquare } from "lucide-react";
import useAuthStore from "../../store/authStore";
import toast from "react-hot-toast";

const Header = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <header className="bg-white/60 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to={"/"} className="flex items-center gap-2">
          <div className="w-8 h-8 flex items-center justify-center">
            <img
              src="/logo.png"
              alt="WriteHub logo"
              className="w-full h-full object-contain"
              width="32"
              height="32"
            />{" "}
          </div>
          <span className="text-xl font-bold text-gray-900">WriteHub</span>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-4">
          {isAuthenticated() ? (
            <>
              <Link
                to={"/create-post"}
                className="flex items-center gap-2 px-4 py-2 cursor-pointer bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <PenSquare className="w-4 h-4" />
                <span className="hidden sm:inline">Write</span>
              </Link>

              <Link
                to={"/profile"}
                className="flex items-center gap-2 px-3 py-2 cursor-pointer text-gray-700 hover:bg-gray-100 rounded-lg transition-all text-sm duration-300"
              >
                {user?.avatar?.url ? (
                  <img
                    src={user.avatar.url}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-medium text-xs transition-all duration-300">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}
                <span className="hidden sm:inline font-medium">
                  {user?.name}
                </span>
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1 px-3 py-2 bg-red-400 text-white  hover:bg-red-600 rounded-lg transition-all text-sm duration-300 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to={"/login"}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 cursor-pointer rounded-lg transition-all duration-300 text-sm font-medium"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-all duration-300 text-sm font-medium"
              >
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
