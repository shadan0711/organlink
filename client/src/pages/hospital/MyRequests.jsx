import { Fragment, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../../services/api";

const MyRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [expandedId, setExpandedId] = useState(null);
    const [cancelTarget, setCancelTarget] = useState(null);
    const [cancelling, setCancelling] = useState(false);
    const [cancelError, setCancelError] = useState("");
    const [success, setSuccess] = useState("");

    const [searchParams, setSearchParams] = useSearchParams();

    const tabs = [
        { key: "all", label: "All Requests" },
        { key: "pending", label: "Pending" },
        { key: "approved", label: "Approved" },
        { key: "rejected", label: "Rejected" },
        { key: "completed", label: "Completed" },
        { key: "cancelled", label: "Cancelled" },
        { key: "expired", label: "Expired" },
    ];

    const statusParam = searchParams.get("status");

    const activeTab = tabs.some(
        (tab) => tab.key === statusParam
    )
        ? statusParam
        : "all";

    const fetchRequests = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/requests/my-requests"
            );

            setRequests(response.data.requests || []);

        } catch (error) {
            console.error("Fetch Requests Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const getStatusStyle = (status) => {
        const styles = {
            pending: "bg-yellow-500/10 text-yellow-400",
            approved: "bg-blue-500/10 text-blue-400",
            rejected: "bg-red-500/10 text-red-400",
            completed: "bg-green-500/10 text-green-400",
            cancelled: "bg-slate-800 text-slate-400",
            expired: "bg-red-500/10 text-red-400",
            unavailable: "bg-slate-800 text-slate-400",
        };

        return styles[status] || "bg-slate-800 text-slate-400";
    };

    const getUrgencyStyle = (urgency) => {
        const styles = {
            critical: "text-red-400",
            high: "text-orange-400",
            medium: "text-yellow-400",
            low: "text-slate-300",
        };

        return styles[urgency] || "text-slate-300";
    };

    const filteredRequests = requests.filter((request) => {
        const matchesStatus =
            activeTab === "all" ||
            request.status === activeTab;

        const query = search.trim().toLowerCase();

        const matchesSearch = [
            request.organ?.organType,
            request.organ?.provider?.name,
            request.patientReference,
            request.patientBloodGroup,
            request._id,
        ].some((value) =>
            String(value || "").toLowerCase().includes(query)
        );

        return matchesStatus && matchesSearch;
    });

    const toggleDetails = (id) => {
        setExpandedId((previous) =>
            previous === id ? null : id
        );
    };
    const handleCancelRequest = async () => {
        if (!cancelTarget || cancelling) return;

        setCancelling(true);
        setCancelError("");
        setSuccess("");

        try {
            const response = await api.patch(
                `/requests/${cancelTarget._id}/cancel`
            );

            setCancelTarget(null);
            setExpandedId(null);

            setSuccess(
                response.data.message ||
                "Request cancelled successfully."
            );

            // Refresh request history
            await fetchRequests();

        } catch (error) {
            console.error("Cancellation Error:", error);

            setCancelError(
                error.response?.data?.message ||
                "Unable to cancel request."
            );
        } finally {
            setCancelling(false);
        }
    };

    return (
        <main className="mx-auto max-w-7xl px-6 py-8">

            {/* Heading */}
            <div className="mb-8 flex items-center justify-between gap-4">

                <div>
                    <h2 className="text-2xl font-semibold">
                        My Requests
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                        Track and review your submitted organ requests.
                    </p>
                </div>

                <button
                    onClick={fetchRequests}
                    disabled={loading}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
                >
                    {loading ? "Loading..." : "Refresh"}
                </button>

            </div>
            {/* Success Message */}
            {success && (
                <div className="mb-6 flex items-center justify-between rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-3">

                    <p className="text-sm text-green-400">
                        {success}
                    </p>

                    <button
                        onClick={() => setSuccess("")}
                        aria-label="Dismiss success message"
                        className="text-green-400 hover:text-green-200"
                    >
                        ✕
                    </button>

                </div>
            )}

            {/* Status Tabs */}
            <div className="mb-6 flex gap-6 overflow-x-auto border-b border-slate-800">

                {tabs.map((tab) => {
                    const count =
                        tab.key === "all"
                            ? requests.length
                            : requests.filter(
                                (request) =>
                                    request.status === tab.key
                            ).length;

                    return (
                        <button
                            key={tab.key}
                            onClick={() => {
                                setSearchParams(
                                    tab.key === "all"
                                        ? {}
                                        : { status: tab.key }
                                );

                                setExpandedId(null);
                            }}
                            className={`flex shrink-0 items-center gap-2 border-b-2 pb-3 text-sm font-medium transition ${activeTab === tab.key
                                ? "border-white text-white"
                                : "border-transparent text-slate-400 hover:text-white"
                                }`}
                        >
                            {tab.label}

                            <span className="text-xs text-slate-500">
                                {count}
                            </span>
                        </button>
                    );
                })}

            </div>


            {/* Search */}
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                <input
                    type="search"
                    placeholder="Search organ, patient reference or organ bank..."
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-slate-500 sm:max-w-md"
                />

                <p className="text-sm text-slate-400">
                    {filteredRequests.length} requests
                </p>

            </div>


            {/* Error */}
            {error && (
                <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                </div>
            )}


            {/* Requests Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-800">

                {loading ? (
                    <div className="p-12 text-center text-sm text-slate-400">
                        Loading requests...
                    </div>
                ) : error ? (
                    <div className="p-10 text-center text-sm text-slate-400">
                        Use Refresh to try again.
                    </div>
                ) : filteredRequests.length === 0 ? (
                    <div className="p-12 text-center">

                        <h3 className="font-medium text-slate-200">
                            No requests found
                        </h3>

                        <p className="mt-2 text-sm text-slate-400">
                            {requests.length === 0
                                ? "Your submitted requests will appear here."
                                : "Try changing your search or status filter."}
                        </p>

                        {requests.length === 0 && (
                            <Link
                                to="/hospital/find-organ"
                                className="mt-5 inline-block text-sm text-blue-400 hover:underline"
                            >
                                Browse available organs →
                            </Link>
                        )}

                    </div>
                ) : (
                    <table className="w-full min-w-[950px] text-left text-sm">

                        <thead className="border-b border-slate-800 bg-slate-900 text-slate-400">

                            <tr>
                                {[
                                    "Organ",
                                    "Patient Ref.",
                                    "Organ Bank",
                                    "Urgency",
                                    "Requested On",
                                    "Status",
                                    "",
                                ].map((heading) => (
                                    <th
                                        key={heading}
                                        className="px-5 py-4 font-medium"
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>

                        </thead>

                        <tbody className="divide-y divide-slate-800">

                            {filteredRequests.map((request) => (
                                <Fragment key={request._id}>

                                    <tr className="transition hover:bg-slate-900/60">

                                        <td className="px-5 py-5">

                                            <p className="font-medium capitalize">
                                                {request.organ?.organType ||
                                                    "Unavailable"}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-400">
                                                {request.organ?.bloodGroup}
                                            </p>

                                        </td>

                                        <td className="px-5 py-5 text-slate-300">
                                            {request.patientReference}
                                        </td>

                                        <td className="px-5 py-5">

                                            <p className="text-slate-300">
                                                {request.organ?.provider?.name ||
                                                    "N/A"}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {request.organ?.location?.city}
                                            </p>

                                        </td>

                                        <td
                                            className={`px-5 py-5 capitalize ${getUrgencyStyle(
                                                request.urgency
                                            )}`}
                                        >
                                            {request.urgency}
                                        </td>

                                        <td className="px-5 py-5 text-slate-400">
                                            {new Date(
                                                request.createdAt
                                            ).toLocaleDateString("en-IN", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </td>

                                        <td className="px-5 py-5">

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(
                                                    request.status
                                                )}`}
                                            >
                                                {request.status}
                                            </span>

                                        </td>

                                        <td className="px-5 py-5 text-right">

                                            <button
                                                onClick={() =>
                                                    toggleDetails(request._id)
                                                }
                                                aria-expanded={
                                                    expandedId === request._id
                                                }
                                                className="whitespace-nowrap text-sm text-slate-400 transition hover:text-white"
                                            >
                                                {expandedId === request._id
                                                    ? "Close ↑"
                                                    : "Details ↓"}
                                            </button>

                                        </td>

                                    </tr>


                                    {/* Expanded Request Details */}
                                    {expandedId === request._id && (
                                        <tr>

                                            <td
                                                colSpan={7}
                                                className="bg-slate-900/60 px-6 py-6"
                                            >

                                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

                                                    <Detail
                                                        label="Patient Blood Group"
                                                        value={request.patientBloodGroup}
                                                    />

                                                    <Detail
                                                        label="Priority Score"
                                                        value={`${request.priorityScore} / 100`}
                                                    />

                                                    <Detail
                                                        label="Requested By"
                                                        value={request.requestedBy?.name}
                                                    />

                                                    <Detail
                                                        label="Last Updated"
                                                        value={new Date(
                                                            request.updatedAt
                                                        ).toLocaleString("en-IN")}
                                                    />

                                                </div>


                                                <div className="mt-6">

                                                    <Detail
                                                        label="Request ID"
                                                        value={request._id}
                                                    />

                                                </div>


                                                {request.message && (
                                                    <div className="mt-6">

                                                        <Detail
                                                            label="Request Message"
                                                            value={request.message}
                                                        />

                                                    </div>
                                                )}


                                                {/* Rejection Details */}
                                                {request.status === "rejected" && (
                                                    <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/5 p-5">

                                                        <h4 className="text-sm font-semibold text-red-400">
                                                            Request Rejected
                                                        </h4>

                                                        <div className="mt-4 grid gap-5 sm:grid-cols-2">

                                                            <Detail
                                                                label="Reason"
                                                                value={
                                                                    request.rejectionReason ||
                                                                    "No reason provided"
                                                                }
                                                            />

                                                            <Detail
                                                                label="Rejected On"
                                                                value={
                                                                    request.rejectedAt
                                                                        ? new Date(
                                                                            request.rejectedAt
                                                                        ).toLocaleString("en-IN")
                                                                        : "N/A"
                                                                }
                                                            />

                                                        </div>

                                                        {request.rejectionRemarks && (
                                                            <div className="mt-5">

                                                                <Detail
                                                                    label="Organ Bank Remarks"
                                                                    value={request.rejectionRemarks}
                                                                />

                                                            </div>
                                                        )}

                                                    </div>
                                                )}
                                                {/* Cancel Pending Request */}
                                                {request.status === "pending" && (
                                                    <div className="mt-6 flex flex-col gap-4 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">

                                                        <p className="text-sm text-slate-400">
                                                            This request is awaiting organ bank approval.
                                                        </p>

                                                        <button
                                                            onClick={() => {
                                                                setCancelTarget(request);
                                                                setCancelError("");
                                                                setSuccess("");
                                                            }}
                                                            className="rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:border-red-500/60 hover:bg-red-500/10"
                                                        >
                                                            Cancel Request
                                                        </button>

                                                    </div>
                                                )}

                                                {request.transfer && (
                                                    <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-5">

                                                        <div>

                                                            <p className="text-xs text-slate-400">
                                                                Transfer Status
                                                            </p>

                                                            <p className="mt-1 text-sm font-medium capitalize">
                                                                {request.transfer.status.replace(
                                                                    /_/g,
                                                                    " "
                                                                )}
                                                            </p>

                                                        </div>

                                                        <Link
                                                            to="/hospital/transfers"
                                                            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                                                        >
                                                            View Transfers →
                                                        </Link>

                                                    </div>
                                                )}

                                            </td>

                                        </tr>
                                    )}

                                </Fragment>
                            ))}

                        </tbody>

                    </table>
                )}

            </div>


            {/* Footer */}
            {!loading && !error && (
                <p className="mt-5 text-xs text-slate-500">
                    Showing {filteredRequests.length} of {requests.length} requests
                </p>
            )}
            {/* Cancellation Confirmation Modal */}
            {cancelTarget && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-5 backdrop-blur-sm">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cancel-title"
                        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
                    >

                        <h3
                            id="cancel-title"
                            className="text-xl font-semibold text-white"
                        >
                            Cancel request?
                        </h3>

                        <p className="mt-3 text-sm leading-6 text-slate-400">
                            This will withdraw your request from the organ
                            bank. You can submit a new request later if the
                            organ is still available.
                        </p>


                        {/* Request Summary */}
                        <div className="mt-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">

                            <div className="flex justify-between gap-4 text-sm">

                                <span className="text-slate-400">
                                    Organ
                                </span>

                                <span className="font-medium capitalize">
                                    {cancelTarget.organ?.organType || "N/A"}
                                </span>

                            </div>

                            <div className="flex justify-between gap-4 text-sm">

                                <span className="text-slate-400">
                                    Blood Group
                                </span>

                                <span>
                                    {cancelTarget.organ?.bloodGroup || "N/A"}
                                </span>

                            </div>

                            <div className="flex justify-between gap-4 text-sm">

                                <span className="text-slate-400">
                                    Patient Reference
                                </span>

                                <span className="break-all text-right">
                                    {cancelTarget.patientReference}
                                </span>

                            </div>

                            <div className="flex justify-between gap-4 text-sm">

                                <span className="text-slate-400">
                                    Organ Bank
                                </span>

                                <span className="text-right">
                                    {cancelTarget.organ?.provider?.name || "N/A"}
                                </span>

                            </div>

                        </div>


                        {/* Cancellation Error */}
                        {cancelError && (
                            <p className="mt-4 text-sm text-red-400">
                                {cancelError}
                            </p>
                        )}


                        {/* Actions */}
                        <div className="mt-6 flex justify-end gap-3">

                            <button
                                autoFocus
                                onClick={() => {
                                    setCancelTarget(null);
                                    setCancelError("");
                                }}
                                disabled={cancelling}
                                className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                            >
                                Keep Request
                            </button>

                            <button
                                onClick={handleCancelRequest}
                                disabled={cancelling}
                                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {cancelling
                                    ? "Cancelling..."
                                    : "Yes, Cancel Request"}
                            </button>

                        </div>

                    </div>

                </div>
            )}
        </main>
    );
};


const Detail = ({ label, value }) => {
    return (
        <div>

            <p className="text-xs text-slate-400">
                {label}
            </p>

            <p className="mt-1 break-words text-sm font-medium text-slate-200">
                {value ?? "N/A"}
            </p>

        </div>
    );
};

export default MyRequests;