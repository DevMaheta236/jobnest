import { useState } from "react";
import toast from "react-hot-toast";
import { JOB_TYPES, WORK_MODES, toInputDate } from "../utils/helpers";

// Turns a job from the API into form values (everything as strings for inputs)
const toFormState = (job, defaultCompany) => ({
  title: job?.title || "",
  companyName: job?.companyName || defaultCompany || "",
  location: job?.location || "",
  jobType: job?.jobType || "Full-time",
  workMode: job?.workMode || "On-site",
  salaryMin: job?.salaryMin ?? "",
  salaryMax: job?.salaryMax ?? "",
  experienceRequired: job?.experienceRequired || "Fresher",
  skills: job?.skills?.join(", ") || "",
  openings: job?.openings ?? 1,
  deadline: toInputDate(job?.deadline),
  status: job?.status || "open",
  description: job?.description || "",
});

const JobForm = ({ job, defaultCompany, onSubmit, submitting, submitLabel, showStatus }) => {
  const [form, setForm] = useState(() => toFormState(job, defaultCompany));

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();

    const min = form.salaryMin === "" ? null : Number(form.salaryMin);
    const max = form.salaryMax === "" ? null : Number(form.salaryMax);

    if (min !== null && max !== null && max < min) {
      return toast.error("Maximum salary cannot be less than minimum salary");
    }
    if (form.description.trim().length < 30) {
      return toast.error("Please write a more detailed job description (at least 30 characters)");
    }

    const payload = {
      title: form.title.trim(),
      companyName: form.companyName.trim(),
      location: form.location.trim(),
      jobType: form.jobType,
      workMode: form.workMode,
      salaryMin: min,
      salaryMax: max,
      experienceRequired: form.experienceRequired.trim() || "Fresher",
      skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
      openings: Math.max(1, Number(form.openings) || 1),
      deadline: form.deadline || null,
      description: form.description.trim(),
    };
    if (showStatus) payload.status = form.status;

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="title">Job title</label>
          <input id="title" name="title" className="input" placeholder="e.g. MERN Stack Developer"
            value={form.title} onChange={handleChange} required />
        </div>

        <div>
          <label className="label" htmlFor="companyName">Company name</label>
          <input id="companyName" name="companyName" className="input"
            value={form.companyName} onChange={handleChange} required />
        </div>
        <div>
          <label className="label" htmlFor="location">Location</label>
          <input id="location" name="location" className="input" placeholder="e.g. Ahmedabad"
            value={form.location} onChange={handleChange} required />
        </div>

        <div>
          <label className="label" htmlFor="jobType">Job type</label>
          <select id="jobType" name="jobType" className="input" value={form.jobType} onChange={handleChange}>
            {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="workMode">Work mode</label>
          <select id="workMode" name="workMode" className="input" value={form.workMode} onChange={handleChange}>
            {WORK_MODES.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="salaryMin">Minimum salary (₹ per year)</label>
          <input id="salaryMin" name="salaryMin" type="number" min="0" className="input"
            placeholder="e.g. 400000" value={form.salaryMin} onChange={handleChange} />
        </div>
        <div>
          <label className="label" htmlFor="salaryMax">Maximum salary (₹ per year)</label>
          <input id="salaryMax" name="salaryMax" type="number" min="0" className="input"
            placeholder="e.g. 800000" value={form.salaryMax} onChange={handleChange} />
        </div>

        <div>
          <label className="label" htmlFor="experienceRequired">Experience required</label>
          <input id="experienceRequired" name="experienceRequired" className="input"
            placeholder="e.g. 1-3 years" value={form.experienceRequired} onChange={handleChange} />
        </div>
        <div>
          <label className="label" htmlFor="openings">Number of openings</label>
          <input id="openings" name="openings" type="number" min="1" className="input"
            value={form.openings} onChange={handleChange} />
        </div>

        <div>
          <label className="label" htmlFor="deadline">Application deadline (optional)</label>
          <input id="deadline" name="deadline" type="date" className="input"
            min={toInputDate(new Date())} value={form.deadline} onChange={handleChange} />
        </div>

        {showStatus && (
          <div>
            <label className="label" htmlFor="status">Status</label>
            <select id="status" name="status" className="input" value={form.status} onChange={handleChange}>
              <option value="open">Open (accepting applications)</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        )}

        <div className="sm:col-span-2">
          <label className="label" htmlFor="skills">Skills required (separate with commas)</label>
          <input id="skills" name="skills" className="input" placeholder="React, Node.js, MongoDB"
            value={form.skills} onChange={handleChange} />
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="description">Job description</label>
          <textarea id="description" name="description" rows="9" className="input"
            placeholder={"Describe the role, responsibilities and requirements.\nLine breaks are kept when candidates read it."}
            value={form.description} onChange={handleChange} required />
        </div>
      </div>

      <button type="submit" className="btn-primary px-8 py-2.5" disabled={submitting}>
        {submitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
};

export default JobForm;