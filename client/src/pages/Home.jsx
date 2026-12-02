import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import JobCard from "../components/JobCard";
import Spinner from "../components/Spinner";
import { useAuth } from "../context/AuthContext";

const steps = {
  seekers: [
    ["Create your profile", "Sign up free and add your skills and resume."],
    ["Search and filter", "Find roles by title, location, type, and salary."],
    ["Apply in one click", "Send your resume and track every application."],
  ],
  recruiters: [
    ["Register your company", "Create a recruiter account in a minute."],
    ["Post your openings", "Describe the role, skills, and salary range."],
    ["Hire the best", "Review applicants and move them through your pipeline."],
  ],
};

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load the 6 newest jobs
  useEffect(() => {
    api
      .get("/jobs", { params: { limit: 6 } })
      .then(({ data }) => setJobs(data.jobs))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("keyword", keyword.trim());
    if (location.trim()) params.set("location", location.trim());
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-brand-600 to-brand-700 px-6 py-14 text-center text-white md:py-20">
        <h1 className="mx-auto max-w-2xl text-3xl font-extrabold leading-tight md:text-5xl">
          Find the job that fits your life
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-brand-100">
          JobNest connects talented job seekers with recruiters who are hiring right now.
        </p>

        <form
          onSubmit={handleSearch}
          className="mx-auto mt-8 flex max-w-3xl flex-col gap-3 rounded-2xl bg-white p-3 shadow-lg md:flex-row"
        >
          <input
            className="input border-0 text-gray-800 focus:ring-0"
            placeholder="Job title, skill, or company"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <input
            className="input border-0 text-gray-800 focus:ring-0 md:border-l"
            placeholder="City or location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <button type="submit" className="btn-primary px-8">
            Search
          </button>
        </form>
      </section>

      {/* Latest jobs */}
      <section>
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Latest jobs</h2>
          <Link to="/jobs" className="text-sm font-semibold text-brand-600 hover:underline">
            View all →
          </Link>
        </div>

        {loading ? (
          <Spinner text="Loading jobs..." />
        ) : jobs.length === 0 ? (
          <div className="card text-center text-gray-500">No jobs have been posted yet.</div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="grid gap-6 md:grid-cols-2">
        {[
          ["For job seekers", steps.seekers],
          ["For recruiters", steps.recruiters],
        ].map(([title, list]) => (
          <div key={title} className="card">
            <h3 className="mb-5 text-lg font-bold text-gray-900">{title}</h3>
            <ol className="space-y-4">
              {list.map(([heading, text], i) => (
                <li key={heading} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-gray-900">{heading}</p>
                    <p className="text-sm text-gray-500">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      {/* Call to action (hidden once logged in) */}
      {!user && (
        <section className="card flex flex-col items-center gap-4 py-10 text-center">
          <h2 className="text-2xl font-bold text-gray-900">Ready to get started?</h2>
          <p className="max-w-md text-gray-500">
            Join JobNest as a job seeker or as a recruiter. It takes less than a minute.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/register?role=jobseeker" className="btn-primary">I'm looking for a job</Link>
            <Link to="/register?role=recruiter" className="btn-outline">I'm hiring</Link>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;