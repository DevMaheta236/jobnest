import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { dashboardPath } from "../utils/helpers";

// Style for navigation links; NavLink gives us isActive
const linkClass = ({ isActive }) =>
  `text-sm font-medium transition hover:text-brand-600 ${
    isActive ? "text-brand-600" : "text-gray-600"
  }`;

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false); // mobile menu

  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    toast.success("Logged out");
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" onClick={close} className="text-2xl font-extrabold text-gray-900">
          Job<span className="text-brand-600">Nest</span>
        </Link>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen(!open)}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? "✕" : "☰"}
        </button>

        {/* Links: hidden on mobile until opened, always visible from md up */}
        <nav
          className={`${
            open ? "flex" : "hidden"
          } absolute left-0 top-16 w-full flex-col gap-4 border-b border-gray-200 bg-white p-4 md:static md:flex md:w-auto md:flex-row md:items-center md:border-0 md:p-0`}
        >
          <NavLink to="/jobs" onClick={close} className={linkClass}>
            Browse Jobs
          </NavLink>

          {!user && (
            <>
              <NavLink to="/login" onClick={close} className={linkClass}>
                Login
              </NavLink>
              <Link to="/register" onClick={close} className="btn-primary">
                Sign Up
              </Link>
            </>
          )}

          {user?.role === "jobseeker" && (
            <>
              <NavLink to="/seeker/dashboard" onClick={close} className={linkClass}>Dashboard</NavLink>
              <NavLink to="/seeker/applications" onClick={close} className={linkClass}>My Applications</NavLink>
              <NavLink to="/seeker/profile" onClick={close} className={linkClass}>Profile</NavLink>
            </>
          )}

    {user?.role === "recruiter" && (
      <>
        <NavLink to="/recruiter/dashboard" onClick={close} className={linkClass}>Dashboard</NavLink>
        <NavLink to="/recruiter/jobs" onClick={close} className={linkClass}>My Jobs</NavLink>
        <NavLink to="/recruiter/post-job" onClick={close} className={linkClass}>Post a Job</NavLink>
        <NavLink to="/recruiter/company" onClick={close} className={linkClass}>Company</NavLink>
      </>
    )}
    {user?.role === "admin" && (
            <>
              <NavLink to="/admin/dashboard" onClick={close} className={linkClass}>Dashboard</NavLink>
              <NavLink to="/admin/users" onClick={close} className={linkClass}>Users</NavLink>
              <NavLink to="/admin/jobs" onClick={close} className={linkClass}>Jobs</NavLink>
            </>
          )}

          {user && (
            <div className="flex items-center gap-3 md:ml-2">
              <Link
                to={dashboardPath(user.role)}
                onClick={close}
                className="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700"
              >
                {user.name}
              </Link>
              <button onClick={handleLogout} className="btn-outline">
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;