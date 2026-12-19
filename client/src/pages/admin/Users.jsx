import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminHeader from "./AdminHeader";
import api from "../../services/api";

const Users = () => {
    const [users, setUsers] = useState([]);
    const [activeTab, setActiveTab] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

   
const fetchUsers = async () => {
    try {
        setLoading(true);
        setError("");

        const response = await api.get("/users");

        setUsers(response.data.users || []);
    } catch (error) {
        console.error("Fetch Users Error:", error);

        setError(
            error.response?.data?.message ||
            error.message ||
            "Failed to fetch users"
        );
    } finally {
        setLoading(false);
    }
};


    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers =
        activeTab === "all"
            ? users
            : users.filter((user) => user.role === activeTab);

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
                onRefresh={fetchUsers}
                refreshing={loading}
            />

            <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
                <p className="text-slate-400">
                    Loading users...
                </p>
            </div>

        </div>
    );
}

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <AdminHeader
                onRefresh={fetchUsers}
                refreshing={loading}
            />
            <div className="max-w-7xl mx-auto p-6 md:p-8">

                <div className="mb-8">
                    <h1 className="text-2xl font-semibold text-white">
                        Users
                    </h1>

                    <p className="mt-1 text-slate-400">
                        Manage registered users and account access.
                    </p>
                </div>


                {/* Error */}
                {error && (
                    <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {/* Tabs */}
                <div className="mb-6 flex flex-wrap gap-2">
                    {[
                        { key: "all", label: "All Users" },
                        { key: "hospital", label: "Hospitals" },
                        { key: "organBank", label: "Organ Banks" },
                        { key: "admin", label: "Admins" },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${activeTab === tab.key
                                ? "border-slate-600 bg-slate-700 text-white"
                                : "border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800"
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Users */}
                {filteredUsers.length === 0 ? (
                    <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
                        <p className="text-slate-400">
                            No users found.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {filteredUsers.map((user) => (
                            <div
                                key={user._id}
                                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                            >
                                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

                                    {/* User info */}
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-slate-300">
                                            {user.name?.charAt(0)?.toUpperCase()}
                                        </div>

                                        <div>
                                            <h2 className="font-semibold text-white">
                                                {user.name}
                                            </h2>

                                            <p className="mt-1 text-sm text-slate-400">
                                                {user.email}
                                            </p>

                                            <p className="mt-1 text-sm text-slate-400">
                                                {user.phone}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Role + Organization */}
                                    <div className="md:min-w-[220px]">
                                        <span
                                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${getRoleStyle(
                                                user.role
                                            )}`}
                                        >
                                            {getRoleLabel(user.role)}
                                        </span>

                                        {user.organization && (
                                            <p className="mt-2 text-sm text-slate-300">
                                                {user.organization.name}
                                            </p>
                                        )}

                                        {user.organization?.city && (
                                            <p className="text-xs text-slate-400">
                                                {user.organization.city},{" "}
                                                {user.organization.state}
                                            </p>
                                        )}
                                    </div>

                                    {/* Status */}
                                    <div className="md:min-w-[100px]">
                                        <span
                                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${user.isActive
                                                ? "bg-green-500/10 text-green-400"
                                                : "bg-red-500/10 text-red-400"
                                                }`}
                                        >
                                            {user.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </div>

                                    {/* Action */}
                                    <Link
                                        to={`/admin/users/${user._id}`}
                                        className="text-sm font-medium text-white hover:underline"
                                    >
                                        View Details →
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Count */}
                <p className="mt-5 text-sm text-slate-400">
                    Showing {filteredUsers.length} of {users.length} users
                </p>
            </div>
        </div>
    );
};

export default Users;