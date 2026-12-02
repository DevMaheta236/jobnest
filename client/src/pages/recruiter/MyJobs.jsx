import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/axios";
import Spinner from "../../components/Spinner";
import { formatDate, formatSalary, getErrorMessage } from "../../utils/helpers";

const TABS = ["All", "Open", "Closed"];

const MyJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("All");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    api
      .get("/jobs/my-jobs")
      .then(({ data }) => setJobs(data))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  const toggleStatus = async (job) => {
    const status = job.status === "open" ? "closed" : "open";
    setBusyId(job._id);
    try {
      await api.put(`/jobs/${job._id}`, { status });
      setJobs((list) => list.map((j) => (j._id === job._id ? { ...j, status } : j)));
      toast.success(status === "closed" ? "Job closed" : "Job reopened");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (job) => {
    const warning = job.applicantCount
      ? `Delete "${job.title}"? Its ${job.applicantCount} application(s) will be deleted too. This cannot be undone.`
      : `Delete "${job.title}"? This cannot be undone.`;
    if (!window.confirm(warning)) return;

    setBusyId(job._id);
    try {
      await api.delete(`/jobs/${job._id}`);
      setJobs((list) => list.filter((j) => j._id !== job._id));
      toast.success("Job deleted");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner text="Loading your jobs..." />;

  const countFor = (t) =>
    t === "All" ? jobs.length : jobs.filter((j) => j.status === t.toLowerCase()).length;
  const visible = tab === "All" ? jobs : jobs.filter((j) => j.status === tab.toLowerCase());

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">My jobs</h1>
        <Link to="/recruiter/post-job" className="btn-primary">+ Post a job</Link>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              tab === t ? "bg-brand-600 text-white" : "border border-gray-200 bg-white text-gray-600 hover:border-brand-500"
            }`}>
            {t} ({countFor(t)})
          </button>
        ))}
      </div>

      {jobs.length === 0 ? (
        <div className="card py-12 text-center">
          <p className="font-semibold text-gray-800">You haven't posted any jobs yet</p>
          <p className="mb-4 mt-1 text-sm text-gray-500">Post your first opening and start receiving applications.</p>
          <Link to="/recruiter/post-job" className="btn-primary">Post a job</Link>
        </div>
      ) : visible.length === 0 ? (
        <div className="card py-10 text-center text-gray-500">No {tab.toLowerCase()} jobs.</div>
      ) : (
        <div className="space-y-4">
          {visible.map((job) => {
            const expired = job.deadline && new Date(job.deadline) < new Date().setHours(0, 0, 0, 0);
            return (
              <div key={job._id} className="card flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/jobs/${job._id}`}
                      className="truncate text-lg font-semibold text-gray-900 hover:text-brand-600">
                      {job.title}
                    </Link>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      job.status === "open" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
                    }`}>
                      {job.status === "open" ? "Open" : "Closed"}
                    </span>
                    {job.status === "open" && expired && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                        Deadline passed
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-gray-600">
                    {job.location} · {job.jobType} · {job.workMode} · {formatSalary(job.salaryMin, job.salaryMax)}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Posted {formatDate(job.createdAt)}
                    {job.deadline && ` · Deadline ${formatDate(job.deadline)}`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link to={`/recruiter/jobs/${job._id}/applicants`} className="btn-primary">
                    {job.applicantCount} applicant{job.applicantCount === 1 ? "" : "s"}
                  </Link>
                  <Link to={`/recruiter/jobs/${job._id}/edit`} className="btn-outline">Edit</Link>
                  <button onClick={() => toggleStatus(job)} disabled={busyId === job._id}
                    className="btn-outline">
                    {job.status === "open" ? "Close" : "Reopen"}
                  </button>
                  <button onClick={() => handleDelete(job)} disabled={busyId === job._id}
                    className="text-sm font-semibold text-red-600 hover:underline disabled:opacity-50">
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyJobs;