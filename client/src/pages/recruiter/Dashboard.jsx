import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/axios";
import Spinner from "../../components/Spinner";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { timeAgo, getErrorMessage } from "../../utils/helpers";

const StatCard = ({ label, value, color }) => (
  <div className="card p-5">
    <p className="text-sm text-gray-500">{label}</p>
    <p className={`mt-1 text-3xl font-extrabold ${color}`}>{value}</p>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ov, myJobs, me] = await Promise.all([
          api.get("/applications/recruiter/overview"),
          api.get("/jobs/my-jobs"),
          api.get("/auth/me"),
        ]);
        setOverview(ov.data);
        setJobs(myJobs.data);
        setProfile(me.data);
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner text="Loading your dashboard..." />;

  const activeJobs = jobs.filter((j) => j.status === "open").length;
  const companyIncomplete = profile && (!profile.companyDescription || !profile.companyWebsite);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hello, {user.name} 👋</h1>
          <p className="text-gray-500">{user.companyName} · hiring overview</p>
        </div>
        <Link to="/recruiter/post-job" className="btn-primary">+ Post a job</Link>
      </div>

      {companyIncomplete && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          <p>Add your company description and website so candidates can learn about you on every job page.</p>
          <Link to="/recruiter/company" className="font-semibold underline">Complete company profile</Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Active jobs" value={activeJobs} color="text-gray-900" />
        <StatCard label="Total applicants" value={overview.total} color="text-brand-600" />
        <StatCard label="Awaiting review" value={overview.counts.Applied} color="text-blue-600" />
        <StatCard label="Hired" value={overview.counts.Hired} color="text-green-600" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent applicants */}
        <div className="card">
          <h2 className="mb-4 text-lg font-bold text-gray-900">Recent applicants</h2>
          {overview.recent.length === 0 ? (
            <p className="py-6 text-center text-gray-500">No applications yet.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {overview.recent.map((a) => (
                <li key={a._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link to={`/recruiter/jobs/${a.job?._id}/applicants`}
                      className="block truncate font-medium text-gray-900 hover:text-brand-600">
                      {a.applicant?.name || "Deleted user"}
                    </Link>
                    <p className="truncate text-sm text-gray-500">
                      {a.job?.title} · {timeAgo(a.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Jobs at a glance */}
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Your jobs</h2>
            <Link to="/recruiter/jobs" className="text-sm font-semibold text-brand-600 hover:underline">Manage all →</Link>
          </div>
          {jobs.length === 0 ? (
            <div className="py-6 text-center text-gray-500">
              <p>You haven't posted any jobs yet.</p>
              <Link to="/recruiter/post-job" className="btn-primary mt-4">Post your first job</Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {jobs.slice(0, 5).map((job) => (
                <li key={job._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900">{job.title}</p>
                    <p className="text-sm text-gray-500">{job.status === "open" ? "Open" : "Closed"} · {job.location}</p>
                  </div>
                  <Link to={`/recruiter/jobs/${job._id}/applicants`}
                    className="shrink-0 text-sm font-semibold text-brand-600 hover:underline">
                    {job.applicantCount} applicant{job.applicantCount === 1 ? "" : "s"}
                  </Link>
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