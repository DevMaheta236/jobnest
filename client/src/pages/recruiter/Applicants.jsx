import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api, { fileUrl } from "../../api/axios";
import Spinner from "../../components/Spinner";
import StatusBadge from "../../components/StatusBadge";
import { formatDate, getErrorMessage } from "../../utils/helpers";

const STATUSES = ["Applied", "Shortlisted", "Rejected", "Hired"];
const TABS = ["All", ...STATUSES];

const Applicants = () => {
  const { id } = useParams();
  const [data, setData] = useState(null); // { job, applications }
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);
  const [openLetter, setOpenLetter] = useState(null);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/applications/job/${id}`)
      .then(({ data }) => setData(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const changeStatus = async (application, status) => {
    if (status === application.status) return;
    setUpdatingId(application._id);
    try {
      const { data: updated } = await api.put(`/applications/${application._id}/status`, { status });
      setData((d) => ({
        ...d,
        applications: d.applications.map((a) =>
          a._id === application._id ? { ...a, status: updated.status } : a
        ),
      }));
      toast.success(`${application.applicant?.name || "Applicant"} marked as ${status}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <Spinner text="Loading applicants..." />;

  if (error || !data) {
    return (
      <div className="card py-12 text-center">
        <h1 className="text-xl font-bold text-gray-900">Can't show applicants</h1>
        <p className="mb-4 mt-1 text-gray-500">{error || "Something went wrong."}</p>
        <Link to="/recruiter/jobs" className="btn-primary">Back to my jobs</Link>
      </div>
    );
  }

  const { job, applications } = data;
  const countFor = (t) =>
    t === "All" ? applications.length : applications.filter((a) => a.status === t).length;
  const visible = tab === "All" ? applications : applications.filter((a) => a.status === tab);

  return (
    <div>
      <Link to="/recruiter/jobs" className="mb-4 inline-block text-sm font-semibold text-brand-600 hover:underline">
        ← Back to my jobs
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Applicants</h1>
        <p className="text-gray-600">
          {job.title} · {job.companyName}
          {job.status === "closed" && <span className="ml-2 text-sm font-semibold text-red-600">(Closed)</span>}
        </p>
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

      {applications.length === 0 ? (
        <div className="card py-12 text-center">
          <p className="font-semibold text-gray-800">No applications yet</p>
          <p className="mt-1 text-sm text-gray-500">When candidates apply, they will show up here.</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="card py-10 text-center text-gray-500">No applicants with this status.</div>
      ) : (
        <div className="space-y-4">
          {visible.map((a) => {
            const p = a.applicant || {};
            return (
              <div key={a._id} className="card">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex min-w-0 gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">
                      {p.name?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-semibold text-gray-900">{p.name || "Deleted user"}</h2>
                      {p.headline && <p className="text-sm text-gray-600">{p.headline}</p>}
                      <p className="mt-1 text-xs text-gray-400">Applied on {formatDate(a.createdAt)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <StatusBadge status={a.status} />
                    <div className="w-40">
                      <select
                        className="input"
                        value={a.status}
                        disabled={updatingId === a._id}
                        onChange={(e) => changeStatus(a, e.target.value)}
                        aria-label="Change status"
                      >
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="text-gray-500">Email</dt>
                    <dd className="truncate font-medium">
                      <a href={`mailto:${p.email}`} className="text-brand-600 hover:underline">{p.email}</a>
                    </dd>
                  </div>
                  <div><dt className="text-gray-500">Phone</dt><dd className="font-medium">{p.phone || "—"}</dd></div>
                  <div><dt className="text-gray-500">Location</dt><dd className="font-medium">{p.location || "—"}</dd></div>
                  <div><dt className="text-gray-500">Experience</dt><dd className="font-medium">{p.experience || "—"}</dd></div>
                  {p.education && (
                    <div className="sm:col-span-2"><dt className="text-gray-500">Education</dt><dd className="font-medium">{p.education}</dd></div>
                  )}
                </dl>

                {p.skills?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {p.skills.map((s) => (
                      <span key={s} className="rounded-lg border border-gray-200 px-2.5 py-0.5 text-xs text-gray-700">{s}</span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-gray-100 pt-4">
                  <a href={fileUrl(a.resume)} target="_blank" rel="noreferrer" className="btn-outline">
                    📄 View resume
                  </a>
                  {a.coverLetter && (
                    <button type="button" className="text-sm font-semibold text-brand-600 hover:underline"
                      onClick={() => setOpenLetter(openLetter === a._id ? null : a._id)}>
                      {openLetter === a._id ? "Hide cover letter" : "Read cover letter"}
                    </button>
                  )}
                </div>

                {openLetter === a._id && (
                  <p className="mt-3 whitespace-pre-line rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
                    {a.coverLetter}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Applicants;