import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Layout
import Layout from "./components/layout/Layout";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

// Protected Route Component
import ProtectedRoute from "./components/auth/ProtectedRoute";

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: "12px",
            background: "#1f2937",
            color: "#fff",
            fontSize: "14px",
          },
          success: {
            style: { background: "#065f46" },
          },
          error: {
            style: { background: "#991b1b" },
          },
        }}
      />

      <Routes>
        <Route element={<Layout />}>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes - will add later */}
          {/* <Route path="/create-post" element={
                        <ProtectedRoute>
                            <CreatePost />
                        </ProtectedRoute>
                    } /> */}

          {/* 404 - Must be last */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
