import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/axios";
import JobCard from "../../components/JobCard";
import Spinner from "../../components/Spinner";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { formatDate, getErrorMessage } from "../../utils/helpers";

// Each item: [label shown when missing, test function]
const profileChecks = [
  ["Add your phone number", (u) => !!u.phone],
  ["Add your location", (u) => !!u.location],
  ["Add a headline", (u) => !!u.headline],
  ["Write a short bio", (u) => !!u.bio],
  ["Add your skills", (u) => u.skills?.length > 0],
  ["Add your experience", (u) => !!u.experience],
  ["Add your education", (u) => !!u.education],
  ["Upload your resume", (u) => !!u.resume],
];

const StatCard = ({ label, value, color }) => (
  <div className="card p-5">
    <p className="text-sm text-gray-500">{label}</p>
    <p className={`mt-1 text-3xl font-extrabold ${color}`}>{value}</p>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [latestJobs, setLatestJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [me, apps, jobs] = await Promise.all([
          api.get("/auth/me"),
          api.get("/applications/my"),
          api.get("/jobs", { params: { limit: 3 } }),
        ]);
        setProfile(me.data);
        setApplications(apps.data);
        setLatestJobs(jobs.data.jobs);
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner text="Loading your dashboard..." />;

  const count = (status) => applications.filter((a) => a.status === status).length;

  const done = profileChecks.filter(([, test]) => profile && test(profile));
  const missing = profileChecks.filter(([, test]) => !(profile && test(profile)));
  const percent = Math.round((done.length / profileChecks.length) * 100);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Hello, {user.name} 👋</h1>
        <p className="text-gray-500">Here's what's happening with your job search.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Total applications" value={applications.length} color="text-gray-900" />
        <StatCard label="Under review" value={count("Applied")} color="text-blue-600" />
        <StatCard label="Shortlisted" value={count("Shortlisted")} color="text-amber-600" />
        <StatCard label="Hired" value={count("Hired")} color="text-green-600" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent applications */}
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Recent applications</h2>
            <Link to="/seeker/applications" className="text-sm font-semibold text-brand-600 hover:underline">
              View all →
            </Link>
          </div>

          {applications.length === 0 ? (
            <div className="py-8 text-center text-gray-500">
              <p>You haven't applied to any jobs yet.</p>
              <Link to="/jobs" className="btn-primary mt-4">Browse jobs</Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {applications.slice(0, 5).map((a) => (
                <li key={a._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link to={`/jobs/${a.job?._id}`} className="block truncate font-medium text-gray-900 hover:text-brand-600">
                      {a.job?.title || "Job removed"}
                    </Link>
                    <p className="truncate text-sm text-gray-500">
                      {a.job?.companyName} · Applied {formatDate(a.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Profile completeness */}
        <div className="card">
          <h2 className="text-lg font-bold text-gray-900">Profile strength</h2>
          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
            {/* Width is dynamic, so it uses an inline style instead of a Tailwind class */}
            <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-2 text-sm font-semibold text-gray-700">{percent}% complete</p>

          {missing.length > 0 ? (
            <>
              <ul className="mt-4 space-y-1.5 text-sm text-gray-600">
                {missing.slice(0, 4).map(([label]) => (
                  <li key={label}>• {label}</li>
                ))}
              </ul>
              <Link to="/seeker/profile" className="btn-outline mt-5 w-full">Complete profile</Link>
            </>
          ) : (
            <p className="mt-4 text-sm text-green-700">Your profile is complete. 🎉</p>
          )}
        </div>
      </div>

      {/* Latest jobs */}
      {latestJobs.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Latest jobs</h2>
            <Link to="/jobs" className="text-sm font-semibold text-brand-600 hover:underline">Browse all →</Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {latestJobs.map((job) => <JobCard key={job._id} job={job} />)}
          </div>
        </section>
      )}
    </div>
  );
};

export default Dashboard;