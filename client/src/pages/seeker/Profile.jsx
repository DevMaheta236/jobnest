import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import api, { fileUrl } from "../../api/axios";
import Spinner from "../../components/Spinner";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage, validateResumeFile } from "../../utils/helpers";

const Profile = () => {
  const { updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: "", email: "", phone: "", location: "",
    headline: "", experience: "", education: "", bio: "",
  });
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [resume, setResume] = useState("");

  // Load the full profile
  useEffect(() => {
    api
      .get("/auth/me")
      .then(({ data }) => {
        setForm({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          location: data.location || "",
          headline: data.headline || "",
          experience: data.experience || "",
          education: data.education || "",
          bio: data.bio || "",
        });
        setSkills(data.skills || []);
        setResume(data.resume || "");
      })
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // ---------- Skills (tag input) ----------
  const addSkill = (raw) => {
    const value = raw.trim();
    if (!value) return;
    if (skills.some((s) => s.toLowerCase() === value.toLowerCase())) return;
    if (skills.length >= 20) return toast.error("You can add up to 20 skills");
    setSkills([...skills, value]);
  };

  const handleSkillKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault(); // stop Enter from submitting the form
      addSkill(skillInput);
      setSkillInput("");
    } else if (e.key === "Backspace" && !skillInput && skills.length) {
      setSkills(skills.slice(0, -1)); // backspace on an empty box removes the last tag
    }
  };

  // ---------- Save details ----------
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Include a skill that was typed but not yet confirmed with Enter
    const finalSkills = [...skills];
    const pending = skillInput.trim();
    if (pending && !finalSkills.some((s) => s.toLowerCase() === pending.toLowerCase())) {
      finalSkills.push(pending);
    }

    setSaving(true);
    try {
      const { email, ...details } = form; // email can't be changed
      const { data } = await api.put("/users/profile", { ...details, skills: finalSkills });
      setSkills(data.skills || []);
      setSkillInput("");
      updateUser(data); // keep the navbar and other pages in sync
      toast.success("Profile updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  // ---------- Resume ----------
  const handleResumeUpload = async (e) => {
    const input = e.target;
    const chosen = input.files[0];
    if (!chosen) return;

    const problem = validateResumeFile(chosen);
    if (problem) {
      input.value = "";
      return toast.error(problem);
    }

    const formData = new FormData();
    formData.append("resume", chosen);

    setUploading(true);
    try {
      const { data } = await api.post("/users/resume", formData);
      setResume(data.resume);
      updateUser({ resume: data.resume }); // Job Details page uses this as the default resume
      toast.success("Resume uploaded");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploading(false);
      input.value = ""; // lets you pick the same file again later
    }
  };

  const handleResumeRemove = async () => {
    if (!window.confirm("Remove your saved resume?")) return;
    try {
      await api.delete("/users/resume");
      setResume("");
      updateUser({ resume: undefined });
      toast.success("Resume removed");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (loading) return <Spinner text="Loading your profile..." />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My profile</h1>

      {/* Resume */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-900">Resume</h2>
        <p className="mb-4 text-sm text-gray-500">
          Save a resume here and it will be used automatically when you apply without uploading a new file.
        </p>

        {resume ? (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-xs font-bold text-brand-700">
                {resume.split(".").pop().toUpperCase()}
              </span>
              <span className="text-sm font-medium text-gray-800">Resume saved</span>
            </div>
            <div className="flex gap-3 text-sm font-semibold">
              <a href={fileUrl(resume)} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
                View
              </a>
              <button type="button" onClick={handleResumeRemove} className="text-red-600 hover:underline">
                Remove
              </button>
            </div>
          </div>
        ) : (
          <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">No resume uploaded yet.</p>
        )}

        <label className="label" htmlFor="resume">
          {resume ? "Replace resume" : "Upload resume"} (PDF, DOC, DOCX, max 5 MB)
        </label>
        <input
          id="resume" type="file" accept=".pdf,.doc,.docx"
          onChange={handleResumeUpload} disabled={uploading}
          className="block w-full text-sm text-gray-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
        />
        {uploading && <p className="mt-2 text-sm text-gray-500">Uploading...</p>}
      </div>

      {/* Details */}
      <form onSubmit={handleSubmit} className="card space-y-5">
        <h2 className="text-lg font-bold text-gray-900">Personal details</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" name="name" className="input" value={form.name} onChange={handleChange} required />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" className="input bg-gray-50 text-gray-500" value={form.email} disabled />
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone</label>
            <input id="phone" name="phone" className="input" value={form.phone} onChange={handleChange} />
          </div>
          <div>
            <label className="label" htmlFor="location">Location</label>
            <input id="location" name="location" className="input" placeholder="City, State"
              value={form.location} onChange={handleChange} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="headline">Headline</label>
          <input id="headline" name="headline" className="input" placeholder="e.g. MERN Stack Developer"
            value={form.headline} onChange={handleChange} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="experience">Experience</label>
            <input id="experience" name="experience" className="input" placeholder="e.g. 2 years"
              value={form.experience} onChange={handleChange} />
          </div>
          <div>
            <label className="label" htmlFor="education">Education</label>
            <input id="education" name="education" className="input" placeholder="e.g. B.Tech Computer Engineering"
              value={form.education} onChange={handleChange} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="bio">About me</label>
          <textarea id="bio" name="bio" rows="4" maxLength={500} className="input"
            placeholder="A short introduction about yourself..."
            value={form.bio} onChange={handleChange} />
          <p className="-mt-1 text-right text-xs text-gray-400">{form.bio.length}/500</p>
        </div>

        {/* Skills tag input */}
        <div>
          <label className="label" htmlFor="skills">Skills</label>
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-300 bg-white p-2 focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100">
            {skills.map((s) => (
              <span key={s} className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
                {s}
                <button
                  type="button" aria-label={`Remove ${s}`}
                  onClick={() => setSkills(skills.filter((x) => x !== s))}
                  className="text-brand-500 hover:text-red-600"
                >
                  ×
                </button>
              </span>
            ))}
            <input
              id="skills"
              className="min-w-32 flex-1 border-0 bg-transparent p-1 text-sm outline-none"
              placeholder={skills.length ? "Add another..." : "Type a skill and press Enter"}
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleSkillKey}
              onBlur={() => { addSkill(skillInput); setSkillInput(""); }}
            />
          </div>
        </div>

        <button type="submit" className="btn-primary px-8" disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
};

export default Profile;