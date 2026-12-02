// Where each role lands after login
export const dashboardPath = (role) => {
  if (role === "admin") return "/admin/dashboard";
  if (role === "recruiter") return "/recruiter/dashboard";
  return "/seeker/dashboard";
};

// Pulls the server's error message out of an Axios error
export const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || "Something went wrong";

// Must match the enums in the Job model (Phase 2)
export const JOB_TYPES = ["Full-time", "Part-time", "Internship", "Contract", "Freelance"];
export const WORK_MODES = ["On-site", "Remote", "Hybrid"];

// 450000 → "4.5 L", 12000000 → "1.2 Cr"
const formatAmount = (n) => {
  if (n >= 10000000) return `${+(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `${+(n / 100000).toFixed(2)} L`;
  return n.toLocaleString("en-IN");
};

// Assumes salary is stored as yearly INR
export const formatSalary = (min, max) => {
  if (min == null && max == null) return "Not disclosed";
  if (min != null && max != null) return `₹${formatAmount(min)} – ₹${formatAmount(max)} / year`;
  return min != null ? `From ₹${formatAmount(min)} / year` : `Up to ₹${formatAmount(max)} / year`;
};

export const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// "3 days ago"
export const timeAgo = (dateString) => {
  const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000);
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [name, size] of units) {
    const value = Math.floor(seconds / size);
    if (value >= 1) return `${value} ${name}${value > 1 ? "s" : ""} ago`;
  }
  return "Just now";
};

// Returns an error message, or null if the file is fine
export const validateResumeFile = (file) => {
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (![".pdf", ".doc", ".docx"].includes(ext)) {
    return "Only PDF, DOC and DOCX files are allowed";
  }
  if (file.size > 5 * 1024 * 1024) {
    return "File is too large. Maximum size is 5 MB";
  }
  return null;
};

// Date → "2026-12-31" (the format <input type="date"> needs), in local time
export const toInputDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};