import { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import api, { fileUrl } from "../api/axios";
import Badge from "../components/Badge";
import Spinner from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import { formatSalary, formatDate, timeAgo, getErrorMessage } from "../utils/helpers";

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB, same limit as the server
const ALLOWED = [".pdf", ".doc", ".docx"];

const JobDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [file, setFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Load the job
  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    api
      .get(`/jobs/${id}`)
      .then(({ data }) => setJob(data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  // If a job seeker is logged in, check whether they already applied
  useEffect(() => {
    if (user?.role !== "jobseeker") return;
    api
      .get("/applications/my")
      .then(({ data }) => setAlreadyApplied(data.some((a) => a.job?._id === id)))
      .catch(() => {});
  }, [user, id]);

  const handleFile = (e) => {
    const chosen = e.target.files[0];
    if (!chosen) return setFile(null);

    const ext = chosen.name.slice(chosen.name.lastIndexOf(".")).toLowerCase();
    if (!ALLOWED.includes(ext)) {
      toast.error("Only PDF, DOC and DOCX files are allowed");
      e.target.value = "";
      return setFile(null);
    }
    if (chosen.size > MAX_SIZE) {
      toast.error("File is too large. Maximum size is 5 MB");
      e.target.value = "";
      return setFile(null);
    }
    setFile(chosen);
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!file && !user.resume) return toast.error("Please choose a resume to upload");

    // Files must be sent as FormData, not JSON
    const formData = new FormData();
    if (file) formData.append("resume", file); // field name must match upload.single("resume")
    formData.append("coverLetter", coverLetter);

    setSubmitting(true);
    try {
      await api.post(`/applications/${id}`, formData);
      toast.success("Application submitted!");
      setAlreadyApplied(true);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner text="Loading job..." />;

  if (notFound || !job) {
    return (
      <div className="card py-12 text-center">
        <h1 className="text-xl font-bold text-gray-900">Job not found</h1>
        <p className="mb-4 mt-1 text-gray-500">It may have been removed by the recruiter.</p>
        <Link to="/jobs" className="btn-primary">Browse jobs</Link>
      </div>
    );
  }

  // Can this job still receive applications?
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const deadlinePassed = job.deadline && new Date(job.deadline) < startOfToday;
  const isOpen = job.status === "open" && !deadlinePassed;

  const company = job.recruiter || {};

  // What to show in the right-hand "Apply" box
  const renderApplyBox = () => {
    if (!isOpen) {
      return <p className="rounded-lg bg-gray-100 p-3 text-sm text-gray-600">
        This job is no longer accepting applications.
      </p>;
    }

    if (!user) {
      return (
        <>
          <p className="mb-3 text-sm text-gray-600">Log in as a job seeker to apply for this job.</p>
          <Link to="/login" state={{ from: location }} className="btn-primary w-full">Login to apply</Link>
          <p className="mt-3 text-center text-xs text-gray-500">
            No account? <Link to="/register" className="font-semibold text-brand-600">Sign up</Link>
          </p>
        </>
      );
    }

    if (user.role !== "jobseeker") {
      return <p className="rounded-lg bg-gray-100 p-3 text-sm text-gray-600">
        You're logged in as {user.role === "admin" ? "an admin" : "a recruiter"}. Only job seekers can apply.
      </p>;
    }

    if (alreadyApplied) {
      return (
        <div className="text-center">
          <p className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700">
            ✓ You have applied to this job
          </p>
          <Link to="/seeker/applications" className="btn-outline mt-3 w-full">Track my applications</Link>
        </div>
      );
    }

    return (
      <form onSubmit={handleApply} className="space-y-4">
        <div>
          <label className="label" htmlFor="resume">Resume (PDF, DOC, DOCX, max 5 MB)</label>
          <input
            id="resume" type="file" accept=".pdf,.doc,.docx" onChange={handleFile}
            className="block w-full text-sm text-gray-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
          />
          {user.resume && !file && (
            <p className="mt-2 text-xs text-gray-500">
              No file chosen: your saved profile resume will be used.{" "}
              <a href={fileUrl(user.resume)} target="_blank" rel="noreferrer"
                className="font-semibold text-brand-600">View</a>
            </p>
          )}
        </div>

        <div>
          <label className="label" htmlFor="coverLetter">Cover letter (optional)</label>
          <textarea
            id="coverLetter" rows="5" maxLength={2000} className="input"
            placeholder="Tell the recruiter why you're a great fit..."
            value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)}
          />
          <p className="-mt-1 text-right text-xs text-gray-400">{coverLetter.length}/2000</p>
        </div>

        <button type="submit" className="btn-primary w-full py-2.5" disabled={submitting}>
          {submitting ? "Submitting..." : "Apply now"}
        </button>
      </form>
    );
  };

  return (
    <div>
      <Link to="/jobs" className="mb-4 inline-block text-sm font-semibold text-brand-600 hover:underline">
        ← Back to jobs
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column: the job */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-2xl font-bold text-brand-700">
                {job.companyName?.[0]?.toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
                <p className="text-gray-600">{job.companyName}</p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Badge>{job.jobType}</Badge>
              <Badge>{job.workMode}</Badge>
              {!isOpen && (
                <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">Closed</span>
              )}
            </div>

            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              <div><dt className="text-gray-500">📍 Location</dt><dd className="font-medium">{job.location}</dd></div>
              <div><dt className="text-gray-500">💰 Salary</dt><dd className="font-medium">{formatSalary(job.salaryMin, job.salaryMax)}</dd></div>
              <div><dt className="text-gray-500">🎓 Experience</dt><dd className="font-medium">{job.experienceRequired}</dd></div>
              <div><dt className="text-gray-500">👥 Openings</dt><dd className="font-medium">{job.openings}</dd></div>
              {job.deadline && (
                <div><dt className="text-gray-500">⏰ Apply before</dt><dd className="font-medium">{formatDate(job.deadline)}</dd></div>
              )}
              <div><dt className="text-gray-500">🕒 Posted</dt><dd className="font-medium">{timeAgo(job.createdAt)}</dd></div>
            </dl>
          </div>

          <div className="card">
            <h2 className="mb-3 text-lg font-bold text-gray-900">Job description</h2>
            {/* whitespace-pre-line keeps the recruiter's line breaks */}
            <p className="whitespace-pre-line text-gray-700">{job.description}</p>

            {job.skills?.length > 0 && (
              <>
                <h3 className="mb-2 mt-6 font-semibold text-gray-900">Skills required</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((s) => (
                    <span key={s} className="rounded-lg border border-gray-200 px-3 py-1 text-sm text-gray-700">{s}</span>
                  ))}
                </div>
              </>
            )}
          </div>

          {(company.companyDescription || company.companyWebsite) && (
            <div className="card">
              <h2 className="mb-3 text-lg font-bold text-gray-900">About {company.companyName || job.companyName}</h2>
              {company.companyDescription && (
                <p className="whitespace-pre-line text-gray-700">{company.companyDescription}</p>
              )}
              {company.companyWebsite && (
                <a href={company.companyWebsite} target="_blank" rel="noreferrer"
                  className="mt-3 inline-block text-sm font-semibold text-brand-600 hover:underline">
                  Visit website ↗
                </a>
              )}
            </div>
          )}
        </div>

        {/* Right column: apply box (sticks while scrolling on large screens) */}
        <aside className="lg:col-span-1">
          <div className="card lg:sticky lg:top-24">
            <h2 className="mb-4 text-lg font-bold text-gray-900">Apply for this job</h2>
            {renderApplyBox()}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default JobDetails;