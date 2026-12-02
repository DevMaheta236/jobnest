import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import Spinner from "../../components/Spinner";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/helpers";

const CompanyProfile = () => {
  const { updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", location: "",
    companyName: "", companyWebsite: "", companyDescription: "",
  });

  useEffect(() => {
    api
      .get("/auth/me")
      .then(({ data }) =>
        setForm({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          location: data.location || "",
          companyName: data.companyName || "",
          companyWebsite: data.companyWebsite || "",
          companyDescription: data.companyDescription || "",
        })
      )
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    let website = form.companyWebsite.trim();
    if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;

    setSaving(true);
    try {
      const { email, ...details } = form; // email can't be changed
      const { data } = await api.put("/users/profile", { ...details, companyWebsite: website });
      setForm((f) => ({ ...f, companyWebsite: data.companyWebsite || "" }));
      updateUser(data); // refresh the stored user (navbar, default company on Post Job)
      toast.success("Company profile updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner text="Loading company profile..." />;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900">Company profile</h1>
      <p className="mb-6 mt-1 text-sm text-gray-500">
        This information appears in the "About the company" section of your job pages.
      </p>

      <form onSubmit={handleSubmit} className="card space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="companyName">Company name</label>
            <input id="companyName" name="companyName" className="input"
              value={form.companyName} onChange={handleChange} required />
          </div>
          <div>
            <label className="label" htmlFor="companyWebsite">Website</label>
            <input id="companyWebsite" name="companyWebsite" className="input" placeholder="www.yourcompany.com"
              value={form.companyWebsite} onChange={handleChange} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="companyDescription">About the company</label>
          <textarea id="companyDescription" name="companyDescription" rows="6" maxLength={1000} className="input"
            placeholder="What does your company do? What is it like to work there?"
            value={form.companyDescription} onChange={handleChange} />
          <p className="-mt-1 text-right text-xs text-gray-400">{form.companyDescription.length}/1000</p>
        </div>

        <h2 className="pt-2 text-lg font-bold text-gray-900">Your contact details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Your name</label>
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

        <button type="submit" className="btn-primary px-8" disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
};

export default CompanyProfile;