import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import Pagination from "../../components/Pagination";
import RoleBadge from "../../components/RoleBadge";
import Spinner from "../../components/Spinner";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { formatDate, getErrorMessage } from "../../utils/helpers";

const Users = () => {
  useDocumentTitle("Manage users");

  const [filters, setFilters] = useState({ search: "", role: "", status: "", page: 1 });
  const [searchInput, setSearchInput] = useState("");
  const [data, setData] = useState({ users: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [reload, setReload] = useState(0); // bump to refetch after a delete

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      try {
        const params = { limit: 10, page: filters.page };
        if (filters.search) params.search = filters.search;
        if (filters.role) params.role = filters.role;
        if (filters.status) params.status = filters.status;

        const { data } = await api.get("/admin/users", { params });
        if (!ignore) setData(data);
      } catch (error) {
        if (!ignore) toast.error(getErrorMessage(error));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [filters, reload]);

  // Any filter change goes back to page 1
  const setFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value, page: 1 }));

  const handleSearch = (e) => {
    e.preventDefault();
    setFilter("search", searchInput.trim());
  };

  const toggleBlock = async (user) => {
    const blocking = !user.isBlocked;
    const message = blocking
      ? `Block ${user.name}? They will be logged out and unable to sign in.${
          user.role === "recruiter" ? " Their open jobs will be closed." : ""
        }`
      : `Unblock ${user.name}?`;
    if (!window.confirm(message)) return;

    setBusyId(user._id);
    try {
      const { data: updated } = await api.put(`/admin/users/${user._id}/block`, { blocked: blocking });
      setData((d) => ({
        ...d,
        users: d.users.map((u) => (u._id === user._id ? { ...u, isBlocked: updated.isBlocked } : u)),
      }));
      toast.success(blocking ? "User blocked" : "User unblocked");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (user) => {
    const extra =
      user.role === "recruiter"
        ? "All of their jobs and the applications to those jobs will be deleted."
        : "All of their applications and uploaded resumes will be deleted.";
    if (!window.confirm(`Permanently delete ${user.name}? ${extra} This cannot be undone.`)) return;

    setBusyId(user._id);
    try {
      await api.delete(`/admin/users/${user._id}`);
      toast.success("User deleted");
      setReload((n) => n + 1);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const hasFilters = filters.search || filters.role || filters.status;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Manage users</h1>

      <div className="card mb-6 space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col gap-3 md:flex-row">
          <input
            className="input"
            placeholder="Search by name, email, or company"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn-primary px-8">Search</button>
        </form>

        <div className="grid grid-cols-2 gap-3 md:max-w-lg">
          <select className="input" value={filters.role} onChange={(e) => setFilter("role", e.target.value)}>
            <option value="">All roles</option>
            <option value="jobseeker">Job Seekers</option>
            <option value="recruiter">Recruiters</option>
            <option value="admin">Admins</option>
          </select>
          <select className="input" value={filters.status} onChange={(e) => setFilter("status", e.target.value)}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between text-sm text-gray-500">
        <span>{loading ? "Loading..." : `${data.total} user${data.total === 1 ? "" : "s"}`}</span>
        {hasFilters && (
          <button
            onClick={() => {
              setSearchInput("");
              setFilters({ search: "", role: "", status: "", page: 1 });
            }}
            className="font-semibold text-brand-600 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <Spinner text="Loading users..." />
      ) : data.users.length === 0 ? (
        <div className="card py-12 text-center text-gray-500">No users match your filters.</div>
      ) : (
        <>
          <div className="card overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.users.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{u.name}</p>
                      <p className="text-gray-500">{u.email}</p>
                      {u.companyName && <p className="text-xs text-gray-400">{u.companyName}</p>}
                    </td>
                    <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                    <td className="whitespace-nowrap px-4 py-3 text-gray-600">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.isBlocked ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
                      }`}>
                        {u.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      {u.role === "admin" ? (
                        <span className="text-xs text-gray-400">Protected</span>
                      ) : (
                        <div className="flex justify-end gap-4">
                          <button
                            onClick={() => toggleBlock(u)}
                            disabled={busyId === u._id}
                            className="font-semibold text-brand-600 hover:underline disabled:opacity-50"
                          >
                            {u.isBlocked ? "Unblock" : "Block"}
                          </button>
                          <button
                            onClick={() => handleDelete(u)}
                            disabled={busyId === u._id}
                            className="font-semibold text-red-600 hover:underline disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={data.page}
            pages={data.pages}
            onChange={(page) => setFilters((f) => ({ ...f, page }))}
          />
        </>
      )}
    </div>
  );
};

export default Users;