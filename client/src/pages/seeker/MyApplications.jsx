import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api, { fileUrl } from "../../api/axios";
import Spinner from "../../components/Spinner";
import StatusBadge from "../../components/StatusBadge";
import { formatDate, getErrorMessage } from "../../utils/helpers";

const TABS = ["All", "Applied", "Shortlisted", "Rejected", "Hired"];

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("All");
  const [withdrawingId, setWithdrawingId] = useState(null);

  useEffect(() => {
    api
      .get("/applications/my")
      .then(({ data }) => setApplications(data))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  const handleWithdraw = async (application) => {
    const title = application.job?.title || "this job";
    if (!window.confirm(`Withdraw your application for "${title}"?`)) return;

    setWithdrawingId(application._id);
    try {
      await api.delete(`/applications/${application._id}`);
      setApplications((list) => list.filter((a) => a._id !== application._id));
      toast.success("Application withdrawn");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setWithdrawingId(null);
    }
  };

  if (loading) return <Spinner text="Loading your applications..." />;

  const countFor = (t) =>
    t === "All" ? applications.length : applications.filter((a) => a.status === t).length;

  const visible = tab === "All" ? applications : applications.filter((a) => a.status === tab);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">My applications</h1>

      {/* Status tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              tab === t
                ? "bg-brand-600 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:border-brand-500"
            }`}
          >
            {t} ({countFor(t)})
          </button>
        ))}
      </div>

      {applications.length === 0 ? (
        <div className="card py-12 text-center">
          <p className="font-semibold text-gray-800">You haven't applied to any jobs yet</p>
          <p className="mb-4 mt-1 text-sm text-gray-500">Find a role you like and apply in a minute.</p>
          <Link to="/jobs" className="btn-primary">Browse jobs</Link>
        </div>
      ) : visible.length === 0 ? (
        <div className="card py-10 text-center text-gray-500">No applications with this status.</div>
      ) : (
        <div className="space-y-4">
          {visible.map((a) => (
            <div key={a._id} className="card flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <Link
                  to={`/jobs/${a.job?._id}`}
                  className="block truncate text-lg font-semibold text-gray-900 hover:text-brand-600"
                >
                  {a.job?.title || "Job removed"}
                </Link>
                <p className="text-sm text-gray-600">
                  {a.job?.companyName}
                  {a.job?.location && ` · ${a.job.location}`}
                  {a.job?.jobType && ` · ${a.job.jobType}`}
                </p>
                <p className="mt-1 text-xs text-gray-400">Applied on {formatDate(a.createdAt)}</p>
                {a.job?.status === "closed" && (
                  <p className="mt-1 text-xs font-medium text-red-600">This job is now closed</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <StatusBadge status={a.status} />
                <a
                  href={fileUrl(a.resume)} target="_blank" rel="noreferrer"
                  className="text-sm font-semibold text-brand-600 hover:underline"
                >
                  View resume
                </a>
                {a.status === "Applied" && (
                  <button
                    onClick={() => handleWithdraw(a)}
                    disabled={withdrawingId === a._id}
                    className="text-sm font-semibold text-red-600 hover:underline disabled:opacity-50"
                  >
                    {withdrawingId === a._id ? "Withdrawing..." : "Withdraw"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplications;