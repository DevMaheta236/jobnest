import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { dashboardPath, getErrorMessage } from "../utils/helpers";

const roles = [
  { value: "jobseeker", title: "Job Seeker", text: "Find and apply to jobs" },
  { value: "recruiter", title: "Recruiter", text: "Post jobs and hire talent" },
];

const Register = () => {
  const { user, register } = useAuth();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") === "recruiter" ? "recruiter" : "jobseeker";

  const [role, setRole] = useState(initialRole);
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "", companyName: "",
  });
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={dashboardPath(user.role)} replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side checks (the server validates again)
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters");
    if (form.password !== form.confirmPassword) return toast.error("Passwords do not match");
    if (role === "recruiter" && !form.companyName.trim()) {
      return toast.error("Company name is required for recruiters");
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role,
      };
      if (role === "recruiter") payload.companyName = form.companyName.trim();

      const created = await register(payload);
      toast.success(`Welcome to JobNest, ${created.name}!`);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="card">
        <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
        <p className="mb-6 mt-1 text-sm text-gray-500">Choose how you want to use JobNest.</p>

        {/* Role selector */}
        <div className="mb-6 grid grid-cols-2 gap-3">
          {roles.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRole(r.value)}
              className={`rounded-xl border-2 p-3 text-left transition ${
                role === r.value
                  ? "border-brand-600 bg-brand-50"
                  : "border-gray-200 hover:border-brand-500"
              }`}
            >
              <p className="font-semibold text-gray-900">{r.title}</p>
              <p className="text-xs text-gray-500">{r.text}</p>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" name="name" className="input" value={form.name}
              onChange={handleChange} required />
          </div>

          {role === "recruiter" && (
            <div>
              <label className="label" htmlFor="companyName">Company name</label>
              <input id="companyName" name="companyName" className="input"
                value={form.companyName} onChange={handleChange} required />
            </div>
          )}

          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className="input"
              value={form.email} onChange={handleChange} required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" name="password" type="password" className="input"
                value={form.password} onChange={handleChange} required />
            </div>
            <div>
              <label className="label" htmlFor="confirmPassword">Confirm password</label>
              <input id="confirmPassword" name="confirmPassword" type="password" className="input"
                value={form.confirmPassword} onChange={handleChange} required />
            </div>
          </div>

          <button type="submit" className="btn-primary w-full py-2.5" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;