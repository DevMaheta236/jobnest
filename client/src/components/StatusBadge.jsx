const styles = {
  Applied: "bg-blue-50 text-blue-700",
  Shortlisted: "bg-amber-50 text-amber-700",
  Rejected: "bg-red-50 text-red-700",
  Hired: "bg-green-50 text-green-700",
};

const StatusBadge = ({ status }) => (
  <span
    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
      styles[status] || "bg-gray-100 text-gray-700"
    }`}
  >
    {status}
  </span>
);

export default StatusBadge;