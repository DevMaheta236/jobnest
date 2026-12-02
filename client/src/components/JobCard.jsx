import { Link } from "react-router-dom";
import Badge from "./Badge";
import { formatSalary, timeAgo } from "../utils/helpers";

const JobCard = ({ job }) => (
  <Link
    to={`/jobs/${job._id}`}
    className="card block transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md"
  >
    <div className="flex items-start gap-3">
      {/* Company initial as a simple logo */}
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-lg font-bold text-brand-700">
        {job.companyName?.[0]?.toUpperCase() || "J"}
      </div>
      <div className="min-w-0">
        <h3 className="truncate text-base font-semibold text-gray-900">{job.title}</h3>
        <p className="truncate text-sm text-gray-500">{job.companyName}</p>
      </div>
    </div>

    <div className="mt-4 flex flex-wrap gap-2">
      <Badge>{job.jobType}</Badge>
      <Badge>{job.workMode}</Badge>
    </div>

    <p className="mt-4 text-sm text-gray-600">📍 {job.location}</p>
    <p className="mt-1 text-sm font-medium text-gray-800">{formatSalary(job.salaryMin, job.salaryMax)}</p>

    {job.skills?.length > 0 && (
      <p className="mt-3 truncate text-xs text-gray-500">
        {job.skills.slice(0, 4).join(" · ")}
      </p>
    )}

    <p className="mt-4 text-xs text-gray-400">Posted {timeAgo(job.createdAt)}</p>
  </Link>
);

export default JobCard;