import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import JobCard from "../components/JobCard";
import Pagination from "../components/Pagination";
import Spinner from "../components/Spinner";
import { JOB_TYPES, WORK_MODES, getErrorMessage } from "../utils/helpers";

const Jobs = () => {
  // The URL is the single source of truth for all filters
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.toString();

  const [data, setData] = useState({ jobs: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState(searchParams.get("keyword") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");

  // Fetch whenever the URL query changes
  useEffect(() => {
    let ignore = false; // prevents an old, slow response from overwriting a newer one

    const loadJobs = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/jobs", {
          params: { ...Object.fromEntries(searchParams), limit: 6 },
        });
        if (!ignore) setData(data);
      } catch (error) {
        if (!ignore) toast.error(getErrorMessage(error));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadJobs();
    // Keep the text boxes in sync when the URL changes from elsewhere (e.g. the Home page search)
    setKeyword(searchParams.get("keyword") || "");
    setLocation(searchParams.get("location") || "");

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  // Set or remove one parameter; any filter change goes back to page 1
  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    keyword.trim() ? next.set("keyword", keyword.trim()) : next.delete("keyword");
    location.trim() ? next.set("location", location.trim()) : next.delete("location");
    next.delete("page");
    setSearchParams(next);
  };

  const changePage = (page) => {
    setParam("page", String(page));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const hasFilters = [...searchParams.keys()].some((k) => k !== "page");

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Browse jobs</h1>

      {/* Search + filters */}
      <div className="card mb-6 space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col gap-3 md:flex-row">
          <input className="input" placeholder="Job title, skill, or company"
            value={keyword} onChange={(e) => setKeyword(e.target.value)} />
          <input className="input" placeholder="Location"
            value={location} onChange={(e) => setLocation(e.target.value)} />
          <button type="submit" className="btn-primary px-8">Search</button>
        </form>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <select className="input" value={searchParams.get("jobType") || ""}
            onChange={(e) => setParam("jobType", e.target.value)}>
            <option value="">All job types</option>
            {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>

          <select className="input" value={searchParams.get("workMode") || ""}
            onChange={(e) => setParam("workMode", e.target.value)}>
            <option value="">All work modes</option>
            {WORK_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>

          <select className="input" value={searchParams.get("minSalary") || ""}
            onChange={(e) => setParam("minSalary", e.target.value)}>
            <option value="">Any salary</option>
            <option value="300000">3 L+ / year</option>
            <option value="600000">6 L+ / year</option>
            <option value="1000000">10 L+ / year</option>
            <option value="2000000">20 L+ / year</option>
          </select>

          <select className="input" value={searchParams.get("sort") || ""}
            onChange={(e) => setParam("sort", e.target.value)}>
            <option value="">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="salary">Highest salary</option>
          </select>
        </div>
      </div>

      {/* Results */}
      <div className="mb-4 flex items-center justify-between text-sm text-gray-500">
        <span>{loading ? "Searching..." : `${data.total} job${data.total === 1 ? "" : "s"} found`}</span>
        {hasFilters && (
          <button onClick={() => setSearchParams({})} className="font-semibold text-brand-600 hover:underline">
            Clear all filters
          </button>
        )}
      </div>

      {loading ? (
        <Spinner text="Finding jobs..." />
      ) : data.jobs.length === 0 ? (
        <div className="card py-12 text-center">
          <p className="font-semibold text-gray-800">No jobs match your search</p>
          <p className="mt-1 text-sm text-gray-500">Try different keywords or clear the filters.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.jobs.map((job) => <JobCard key={job._id} job={job} />)}
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={changePage} />
        </>
      )}
    </div>
  );
};

export default Jobs;