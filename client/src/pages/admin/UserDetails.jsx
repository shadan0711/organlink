import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import AdminHeader from "./AdminHeader";

const UserDetails = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchUser = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/users/${userId}`);

      setUser(response.data.user);
    } catch (error) {
      console.error("Fetch User Error:", error);

      setError(
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch user"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [userId]);

  const updateStatus = async () => {
    if (!user) return;

    const action = user.isActive ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this user?`
    );

    if (!confirmed) return;

    try {
      setUpdating(true);
      setError("");

      const response = await api.patch(
        `/users/${userId}/status`,
        {
          isActive: !user.isActive,
        }
      );

      setUser(response.data.user);
    } catch (error) {
      console.error("Update User Status Error:", error);

      setError(
        error.response?.data?.message ||
        error.message ||
        "Failed to update user status"
      );
    } finally {
      setUpdating(false);
    }
  };

  const getRoleLabel = (role) => {
    if (role === "organBank") return "Organ Bank";

    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  const getRoleStyle = (role) => {
    if (role === "hospital") {
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    }

    if (role === "organBank") {
      return "bg-purple-500/10 text-purple-400 border-purple-500/20";
    }

    return "bg-slate-800 text-slate-300 border-slate-800";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">

        <AdminHeader
          onRefresh={fetchUser}
          refreshing={loading || updating}
        />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          <p className="text-slate-400">Loading user...</p>
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">

        <AdminHeader
          onRefresh={fetchUser}
          refreshing={loading || updating}
        />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          <Link
            to="/admin/users"
            className="text-sm text-slate-400 hover:text-white"
          >
            ← Back to Users
          </Link>

          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* Back */}
        <Link
          to="/admin/users"
          className="text-sm text-slate-400 hover:text-white"
        >
          ← Back to Users
        </Link>

        {/* Header */}
        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-800 text-lg font-semibold text-slate-300">
                {user.name?.charAt(0)?.toUpperCase()}
              </div>

              <div>
                <h1 className="text-2xl font-semibold text-white">
                  {user.name}
                </h1>

                <p className="mt-1 text-sm text-slate-400">
                  {user.email}
                </p>

                <div className="mt-2">
                  <span
                    className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${getRoleStyle(
                      user.role
                    )}`}
                  >
                    {getRoleLabel(user.role)}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <span
                className={`inline-flex rounded-full px-4 py-2 text-sm font-medium ${user.isActive
                  ? "bg-green-500/10 text-green-400"
                  : "bg-red-500/10 text-red-400"
                  }`}
              >
                {user.isActive ? "Active Account" : "Inactive Account"}
              </span>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* User Information */}
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-white">
            User Information
          </h2>

          <div className="mt-5 grid gap-5 md:grid-cols-2">

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Full Name
              </p>
              <p className="mt-1 text-sm text-white">
                {user.name}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Email
              </p>
              <p className="mt-1 text-sm text-white">
                {user.email}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Phone
              </p>
              <p className="mt-1 text-sm text-white">
                {user.phone}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Role
              </p>
              <p className="mt-1 text-sm text-white">
                {getRoleLabel(user.role)}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Account Status
              </p>
              <p
                className={`mt-1 text-sm font-medium ${user.isActive
                  ? "text-green-400"
                  : "text-red-400"
                  }`}
              >
                {user.isActive ? "Active" : "Inactive"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Registered
              </p>
              <p className="mt-1 text-sm text-white">
                {new Date(user.createdAt).toLocaleDateString()}
              </p>
            </div>

          </div>
        </div>

        {/* Organization */}
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-white">
            Organization
          </h2>

          {user.organization ? (
            <div className="mt-5 grid gap-5 md:grid-cols-2">

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Organization Name
                </p>
                <p className="mt-1 text-sm text-white">
                  {user.organization.name}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Organization Type
                </p>
                <p className="mt-1 text-sm text-white">
                  {user.organization.type === "organBank"
                    ? "Organ Bank"
                    : "Hospital"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Registration Number
                </p>
                <p className="mt-1 text-sm text-white">
                  {user.organization.registrationNumber || "—"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Location
                </p>
                <p className="mt-1 text-sm text-white">
                  {user.organization.city},{" "}
                  {user.organization.state}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Organization Status
                </p>
                <p
                  className={`mt-1 text-sm font-medium ${user.organization.isActive
                    ? "text-green-400"
                    : "text-red-400"
                    }`}
                >
                  {user.organization.isActive
                    ? "Active"
                    : "Inactive"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Verification
                </p>
                <p
                  className={`mt-1 text-sm font-medium ${user.organization.isVerified
                    ? "text-green-400"
                    : "text-orange-400"
                    }`}
                >
                  {user.organization.isVerified
                    ? "Verified"
                    : "Not Verified"}
                </p>
              </div>

            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-400">
              This user is not linked to an organization.
            </p>
          )}
        </div>

        {/* Account Actions */}
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-white">
            Account Actions
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Control whether this user can access OrganLink.
          </p>

          <button
            onClick={updateStatus}
            disabled={updating || user.role === "admin"}
            className={`mt-5 rounded-lg px-5 py-2.5 text-sm font-medium transition ${user.role === "admin"
              ? "cursor-not-allowed bg-slate-800 text-slate-400"
              : user.isActive
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-green-600 text-white hover:bg-green-700"
              }`}
          >
            {updating
              ? "Updating..."
              : user.role === "admin"
                ? "Admin Account"
                : user.isActive
                  ? "Deactivate User"
                  : "Activate User"}
          </button>

          {user.role === "admin" && (
            <p className="mt-2 text-xs text-slate-400">
              Admin accounts cannot be deactivated from this panel.
            </p>
          )}
        </div>

      </div>
    </div>
  );
};

export default UserDetails;