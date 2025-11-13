import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import AdminSidebar from "../../components/layout/AdminSidebar";
import apiClient from "../../services/apiClient";
import type { Role, UserProfile } from "../../types";

const AdminUsers = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get<UserProfile[]>("/users");
      setUsers(data);
    } catch (error: any) {
      toast.error(error?.message ?? "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId: string, role: Role) => {
    try {
      await apiClient.patch(`/users/${userId}/role`, { role });
      toast.success("User role updated");
      fetchUsers();
    } catch (error: any) {
      toast.error(error?.message ?? "Failed to update role");
    }
  };

  return (
    <div className="flex gap-6">
      <AdminSidebar />
      <div className="flex-1 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-slate-900">Manage Users</h1>
          <button
            type="button"
            onClick={fetchUsers}
            className="rounded-md border border-primary-dark bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
            disabled={loading}
          >
            Refresh
          </button>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Name</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Email</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Role</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-600">Addresses</th>
                  <th className="px-4 py-2 text-right font-semibold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className="px-4 py-2 font-medium text-slate-900">{user.name}</td>
                    <td className="px-4 py-2 text-slate-600">{user.email}</td>
                    <td className="px-4 py-2 text-slate-600">{user.role}</td>
                    <td className="px-4 py-2 text-slate-600">{user.addresses.length}</td>
                    <td className="px-4 py-2 text-right">
                      <div className="flex justify-end gap-2">
                        {(["user", "admin"] as const).map((role) => (
                          <button
                            key={role}
                            type="button"
                            onClick={() => handleRoleChange(user._id, role)}
                            className={`rounded-md border px-3 py-1 text-xs font-semibold ${
                              user.role === role
                                ? "border-primary-dark bg-primary text-white"
                                : "border-primary-dark bg-surface text-black hover:bg-primary/10"
                            }`}
                            disabled={loading}
                          >
                            {role}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!users.length && <p className="mt-4 text-sm text-slate-600">No users found.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
