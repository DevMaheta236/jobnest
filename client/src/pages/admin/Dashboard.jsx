import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/axios";
import Spinner from "../../components/Spinner";
import RoleBadge from "../../components/RoleBadge";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { useAuth } from "../../context/AuthContext";
import { timeAgo, getErrorMessage } from "../../utils/helpers";

const StatCard = ({ label, value, hint, color = "text-gray-900" }) => (
  <div className="card p-5">
    <p className="text-sm text-gray-500">{label}</p>
    <p className={`mt-1 text-3xl font-extrabold ${color}`}>{value}</p>
    {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
  </div>
);

const STATUS_BARS = [
  ["Applied", "bg-blue-500"],
  ["Shortlisted", "bg-amber-500"],
  ["Rejected", "bg-red-500"],
  ["Hired", "bg-green-500"],
];

const Dashboard = () => {
  useDocumentTitle("Admin dashboard");
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then(({ data }) => setStats(data))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading platform statistics..." />;
  if (!stats) return <div className="card py-10 text-center text-gray-500">Could not load statistics.</div>;

  const { users, jobs, applications, recentUsers, recentJobs } = stats;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin dashboard</h1>
        <p className="text-gray-500">Welcome, {user.name}. Here's how JobNest is doing.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total users" value={users.total} hint={`+${users.newThisWeek} this week`} />
        <StatCard label="Job seekers" value={users.jobseeker} color="text-blue-600" />
        <StatCard label="Recruiters" value={users.recruiter} color="text-purple-600" />
        <StatCard label="Blocked users" value={users.blocked} color="text-red-600" />
        <StatCard label="Open jobs" value={jobs.open} hint={`${jobs.closed} closed`} color="text-green-600" />
        <StatCard label="Total jobs" value={jobs.total} />
        <StatCard label="Applications" value={applications.total} color="text-brand-600" />
        <StatCard label="Hired" value={applications.Hired} color="text-green-600" />
      </div>

      {/* Application pipeline */}
      <div className="card">
        <h2 className="mb-4 text-lg font-bold text-gray-900">Application pipeline</h2>
        {applications.total === 0 ? (
          <p className="text-sm text-gray-500">No applications yet.</p>
        ) : (
          <div className="space-y-3">
            {STATUS_BARS.map(([status, color]) => {
              const count = applications[status];
              const percent = Math.round((count / applications.total) * 100);
              return (
                <div key={status}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-gray-700">{status}</span>
                    <span className="text-gray-500">{count} ({percent}%)</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                    <div className={`h-full rounded-full ${color}`} style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Newest users</h2>
            <Link to="/admin/users" className="text-sm font-semibold text-brand-600 hover:underline">Manage →</Link>
          </div>
          {recentUsers.length === 0 ? (
            <p className="py-4 text-sm text-gray-500">No users yet.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentUsers.map((u) => (
                <li key={u._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900">{u.name}</p>
                    <p className="truncate text-sm text-gray-500">
                      {u.companyName ? `${u.companyName} · ` : ""}{timeAgo(u.createdAt)}
                    </p>
                  </div>
                  <RoleBadge role={u.role} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Newest jobs</h2>
            <Link to="/admin/jobs" className="text-sm font-semibold text-brand-600 hover:underline">Manage →</Link>
          </div>
          {recentJobs.length === 0 ? (
            <p className="py-4 text-sm text-gray-500">No jobs yet.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentJobs.map((j) => (
                <li key={j._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link to={`/jobs/${j._id}`} className="block truncate font-medium text-gray-900 hover:text-brand-600">
                      {j.title}
                    </Link>
                    <p className="truncate text-sm text-gray-500">{j.companyName} · {timeAgo(j.createdAt)}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    j.status === "open" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
                  }`}>
                    {j.status === "open" ? "Open" : "Closed"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;