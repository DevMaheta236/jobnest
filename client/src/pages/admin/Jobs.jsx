import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/axios";
import Pagination from "../../components/Pagination";
import Spinner from "../../components/Spinner";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { formatDate, getErrorMessage } from "../../utils/helpers";

const Jobs = () => {
  useDocumentTitle("Manage jobs");

  const [filters, setFilters] = useState({ search: "", status: "", page: 1 });
  const [searchInput, setSearchInput] = useState("");
  const [data, setData] = useState({ jobs: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      try {
        const params = { limit: 10, page: filters.page };
        if (filters.search) params.search = filters.search;
        if (filters.status) params.status = filters.status;

        const { data } = await api.get("/admin/jobs", { params });
        if (!ignore) setData(data);
      } catch (error) {
        if (!ignore) toast.error(getErrorMessage(error));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [filters, reload]);

  const setFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value, page: 1 }));

  const handleSearch = (e) => {
    e.preventDefault();
    setFilter("search", searchInput.trim());
  };

  const toggleStatus = async (job) => {
    const status = job.status === "open" ? "closed" : "open";
    setBusyId(job._id);
    try {
      await api.put(`/admin/jobs/${job._id}/status`, { status });
      setData((d) => ({
        ...d,
        jobs: d.jobs.map((j) => (j._id === job._id ? { ...j, status } : j)),
      }));
      toast.success(status === "closed" ? "Job closed" : "Job reopened");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (job) => {
    const extra = job.applicantCount
      ? ` Its ${job.applicantCount} application(s) and their resumes will be deleted too.`
      : "";
    if (!window.confirm(`Permanently delete "${job.title}"?${extra} This cannot be undone.`)) return;

    setBusyId(job._id);
    try {
      await api.delete(`/admin/jobs/${job._id}`);
      toast.success("Job deleted");
      setReload((n) => n + 1);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const hasFilters = filters.search || filters.status;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Manage jobs</h1>

      <div className="card mb-6 space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col gap-3 md:flex-row">
          <input
            className="input"
            placeholder="Search by title, company, or location"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn-primary px-8">Search</button>
        </form>

        <div className="md:max-w-xs">
          <select className="input" value={filters.status} onChange={(e) => setFilter("status", e.target.value)}>
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between text-sm text-gray-500">
        <span>{loading ? "Loading..." : `${data.total} job${data.total === 1 ? "" : "s"}`}</span>
        {hasFilters && (
          <button
            onClick={() => {
              setSearchInput("");
              setFilters({ search: "", status: "", page: 1 });
            }}
            className="font-semibold text-brand-600 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <Spinner text="Loading jobs..." />
      ) : data.jobs.length === 0 ? (
        <div className="card py-12 text-center text-gray-500">No jobs match your filters.</div>
      ) : (
        <>
          <div className="card overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Job</th>
                  <th className="px-4 py-3">Recruiter</th>
                  <th className="px-4 py-3">Applicants</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Posted</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link to={`/jobs/${job._id}`} className="font-medium text-gray-900 hover:text-brand-600">
                        {job.title}
                      </Link>
                      <p className="text-gray-500">{job.companyName} · {job.location}</p>
                    </td>
                    <td className="px-4 py-3">
                      {job.recruiter ? (
                        <>
                          <p className="text-gray-800">{job.recruiter.name}</p>
                          <p className="text-xs text-gray-400">
                            {job.recruiter.email}
                            {job.recruiter.isBlocked && <span className="ml-1 font-semibold text-red-600">(blocked)</span>}
                          </p>
                        </>
                      ) : (
                        <span className="text-gray-400">Deleted user</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">{job.applicantCount}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        job.status === "open" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
                      }`}>
                        {job.status === "open" ? "Open" : "Closed"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-gray-600">{formatDate(job.createdAt)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="flex justify-end gap-4">
                        <button
                          onClick={() => toggleStatus(job)}
                          disabled={busyId === job._id}
                          className="font-semibold text-brand-600 hover:underline disabled:opacity-50"
                        >
                          {job.status === "open" ? "Close" : "Reopen"}
                        </button>
                        <button
                          onClick={() => handleDelete(job)}
                          disabled={busyId === job._id}
                          className="font-semibold text-red-600 hover:underline disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={data.page}
            pages={data.pages}
            onChange={(page) => setFilters((f) => ({ ...f, page }))}
          />
        </>
      )}
    </div>
  );
};

export default Jobs;