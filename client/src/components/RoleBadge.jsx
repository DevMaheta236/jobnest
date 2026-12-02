const styles = {
  jobseeker: "bg-blue-50 text-blue-700",
  recruiter: "bg-purple-50 text-purple-700",
  admin: "bg-amber-50 text-amber-700",
};

const labels = {
  jobseeker: "Job Seeker",
  recruiter: "Recruiter",
  admin: "Admin",
};

const RoleBadge = ({ role }) => (
  <span
    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
      styles[role] || "bg-gray-100 text-gray-700"
    }`}
  >
    {labels[role] || role}
  </span>
);

export default RoleBadge;