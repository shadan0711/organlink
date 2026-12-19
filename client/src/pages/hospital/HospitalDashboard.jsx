import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const HospitalDashboard = () => {
    const [stats, setStats] = useState(null);
    const [requests, setRequests] = useState([]);
    const [organs, setOrgans] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [now, setNow] = useState(Date.now());

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                dashboardResponse,
                requestsResponse,
                organsResponse,
            ] = await Promise.all([
                api.get("/dashboard/hospital"),
                api.get("/requests/my-requests"),
                api.get("/organs"),
            ]);

            setStats(dashboardResponse.data.stats);
            setRequests(requestsResponse.data.requests || []);
            setOrgans(organsResponse.data.organs || []);

        } catch (error) {
            console.error("Hospital Dashboard Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load dashboard"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    // Update expiry countdown every 30 seconds
    useEffect(() => {
        const timer = setInterval(() => {
            setNow(Date.now());
        }, 30000);

        return () => clearInterval(timer);
    }, []);

    const availableOrgans = organs.filter(
        (organ) =>
            organ.status === "available" &&
            new Date(organ.expiresAt).getTime() > now
    );

    const getTimeRemaining = (expiresAt) => {
        const difference = new Date(expiresAt).getTime() - now;

        if (difference <= 0) return "Expired";

        const totalMinutes = Math.ceil(difference / 60000);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        return `${hours}h ${minutes}m`;
    };

    const getStatusStyle = (status) => {
        const styles = {
            pending: "text-yellow-400 bg-yellow-500/10",
            approved: "text-blue-400 bg-blue-500/10",
            rejected: "text-red-400 bg-red-500/10",
            completed: "text-green-400 bg-green-500/10",
            cancelled: "text-slate-400 bg-slate-800",
            expired: "text-red-400 bg-red-500/10",
            unavailable: "text-slate-400 bg-slate-800",
        };

        return styles[status] || "text-slate-400 bg-slate-800";
    };

    if (loading) {
        return (
            <div className="flex min-h-[75vh] items-center justify-center text-slate-400">
                Loading dashboard...
            </div>
        );
    }

    if (error || !stats) {
        return (
            <div className="flex min-h-[75vh] flex-col items-center justify-center gap-4">

                <p className="text-red-400">
                    {error || "Dashboard data unavailable"}
                </p>

                <button
                    onClick={fetchDashboard}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                    Try again
                </button>

            </div>
        );
    }

    return (
        <main className="mx-auto max-w-7xl px-6 py-8">

            {/* Heading */}
            <div className="mb-8 flex items-center justify-between gap-4">

                <div>
                    <h2 className="text-2xl font-semibold">
                        Hospital Dashboard
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                        Overview of organ availability, requests and transfers.
                    </p>
                </div>

                <button
                    onClick={fetchDashboard}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                    Refresh
                </button>

            </div>


            {/* Statistics */}
            <section className="grid grid-cols-2 divide-slate-800 border-y border-slate-800 lg:grid-cols-4 lg:divide-x">

                <Metric
                    label="Available Organs"
                    value={availableOrgans.length}
                    path="/hospital/find-organ"
                />

                <Metric
                    label="Pending Requests"
                    value={stats.pendingRequests}
                    path="/hospital/my-requests?status=pending"
                />

                <Metric
                    label="Active Transfers"
                    value={stats.activeTransfers}
                    path="/hospital/transfers"
                />

                <Metric
                    label="Completed Requests"
                    value={stats.completedRequests}
                    path="/hospital/my-requests?status=completed"
                />

            </section>


            {/* Recent Requests */}
            <section className="mt-10">

                <div className="mb-5 flex items-center justify-between">

                    <div>
                        <h3 className="text-lg font-semibold">
                            Recent Requests
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                            Your latest organ requests.
                        </p>
                    </div>

                    <Link
                        to="/hospital/my-requests"
                        className="text-sm text-slate-400 transition hover:text-white"
                    >
                        View all →
                    </Link>

                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-800">

                    {requests.length === 0 ? (
                        <div className="p-10 text-center text-sm text-slate-400">
                            No requests submitted yet.
                        </div>
                    ) : (
                        <table className="w-full min-w-[650px] text-left text-sm">

                            <thead className="border-b border-slate-800 bg-slate-900 text-slate-400">
                                <tr>
                                    <th className="px-5 py-4 font-medium">
                                        Organ
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Organ Bank
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Urgency
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Date
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Status
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-800">

                                {requests.slice(0, 5).map((request) => (
                                    <tr
                                        key={request._id}
                                        className="transition hover:bg-slate-900/60"
                                    >
                                        <td className="px-5 py-4 font-medium capitalize">
                                            {request.organ?.organType || "Unavailable"}
                                        </td>

                                        <td className="px-5 py-4 text-slate-300">
                                            {request.organ?.provider?.name || "N/A"}
                                        </td>

                                        <td className="px-5 py-4 capitalize text-slate-300">
                                            {request.urgency}
                                        </td>

                                        <td className="px-5 py-4 text-slate-400">
                                            {new Date(
                                                request.createdAt
                                            ).toLocaleDateString("en-IN")}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(
                                                    request.status
                                                )}`}
                                            >
                                                {request.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}

                            </tbody>

                        </table>
                    )}

                </div>

            </section>


            {/* Available Organs */}
            <section className="mt-10 mb-8">

                <div className="mb-5 flex items-center justify-between">

                    <div>
                        <h3 className="text-lg font-semibold">
                            Available Organs
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                            Available listings ordered by expiry.
                        </p>
                    </div>

                    <Link
                        to="/hospital/find-organ"
                        className="text-sm text-slate-400 transition hover:text-white"
                    >
                        View all →
                    </Link>

                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-800">

                    {availableOrgans.length === 0 ? (
                        <div className="p-10 text-center text-sm text-slate-400">
                            No organs are currently available.
                        </div>
                    ) : (
                        <table className="w-full min-w-[700px] text-left text-sm">

                            <thead className="border-b border-slate-800 bg-slate-900 text-slate-400">

                                <tr>
                                    <th className="px-5 py-4 font-medium">
                                        Organ
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Blood Group
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Organ Bank
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Location
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Time Remaining
                                    </th>
                                </tr>

                            </thead>

                            <tbody className="divide-y divide-slate-800">

                                {availableOrgans.slice(0, 5).map((organ) => (
                                    <tr
                                        key={organ._id}
                                        className="transition hover:bg-slate-900/60"
                                    >

                                        <td className="px-5 py-4 font-medium capitalize">
                                            {organ.organType}
                                        </td>

                                        <td className="px-5 py-4 text-slate-300">
                                            {organ.bloodGroup}
                                        </td>

                                        <td className="px-5 py-4 text-slate-300">
                                            {organ.provider?.name || "N/A"}
                                        </td>

                                        <td className="px-5 py-4 text-slate-300">
                                            {organ.location?.city || "N/A"}
                                        </td>

                                        <td className="px-5 py-4 font-medium tabular-nums text-slate-300">
                                            {getTimeRemaining(organ.expiresAt)}
                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>
                    )}

                </div>

            </section>

        </main>
    );
};


const Metric = ({ label, value, path }) => {
    return (
        <Link
            to={path}
            className="group px-5 py-6 transition hover:bg-slate-900/60"
        >

            <p className="text-sm text-slate-400 transition group-hover:text-slate-200">
                {label}
            </p>

            <p className="mt-2 text-3xl font-semibold tabular-nums">
                {value ?? 0}
            </p>

        </Link>
    );
};

export default HospitalDashboard;