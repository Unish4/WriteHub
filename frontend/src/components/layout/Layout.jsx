import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      {/* Main content - Outlet renders the current route's component */}
      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
