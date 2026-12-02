import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

const Layout = () => (
  <div className="flex min-h-screen flex-col bg-gray-50 text-gray-800">
    <Navbar />
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <Outlet />
    </main>
    <footer className="border-t border-gray-200 py-6 text-center text-sm text-gray-500">
      © {new Date().getFullYear()} JobNest. All rights reserved.
    </footer>
  </div>
);

export default Layout;