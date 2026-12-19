import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const organTypes = [
    "kidney",
    "liver",
    "heart",
    "lung",
    "pancreas",
    "cornea",
];

const bloodGroups = [
    "A+", "A-", "B+", "B-",
    "AB+", "AB-", "O+", "O-",
];

const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-slate-500";

const FindOrgan = () => {
    const [activeTab, setActiveTab] = useState("all");

    const [organs, setOrgans] = useState([]);
    const [matches, setMatches] = useState([]);
    const [pendingIds, setPendingIds] = useState([]);

    const [loading, setLoading] = useState(true);
    const [matching, setMatching] = useState(false);
    const [searched, setSearched] = useState(false);

    const [error, setError] = useState("");
    const [matchError, setMatchError] = useState("");
    const [requestWarning, setRequestWarning] = useState("");

    const [search, setSearch] = useState("");
    const [organFilter, setOrganFilter] = useState("");
    const [bloodFilter, setBloodFilter] = useState("");

    const [now, setNow] = useState(Date.now());

    const [formData, setFormData] = useState({
        organType: "kidney",
        bloodGroup: "O+",
        urgency: "high",
        lat: "",
        lng: "",
    });

    const [submittedCriteria, setSubmittedCriteria] =
        useState(null);


    // Fetch all available organs
    const fetchOrgans = async () => {
        setLoading(true);
        setError("");
        setRequestWarning("");

        try {
            const [organResult, requestResult] =
                await Promise.allSettled([
                    api.get("/organs"),
                    api.get("/requests/my-requests"),
                ]);

            if (organResult.status === "rejected") {
                throw organResult.reason;
            }

            setOrgans(organResult.value.data.organs || []);
            setNow(Date.now());

            if (requestResult.status === "fulfilled") {
                const pendingRequests =
                    requestResult.value.data.requests.filter(
                        (request) => request.status === "pending"
                    );

                setPendingIds(
                    pendingRequests
                        .map((request) => request.organ?._id)
                        .filter(Boolean)
                );
            } else {
                setRequestWarning(
                    "Unable to check existing requests. Refresh to try again."
                );
            }

        } catch (error) {
            console.error("Organ Fetch Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load available organs."
            );
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        fetchOrgans();
    }, []);


    // Update countdown automatically
    useEffect(() => {
        const timer = setInterval(() => {
            setNow(Date.now());
        }, 10000);

        return () => clearInterval(timer);
    }, []);


    const getTimeRemaining = (expiresAt) => {
        const difference =
            new Date(expiresAt).getTime() - now;

        if (difference <= 0) {
            return {
                text: "Expired",
                color: "text-red-400",
            };
        }

        const totalMinutes = Math.ceil(
            difference / 60000
        );

        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        let color = "text-green-400";

        if (difference <= 2 * 60 * 60 * 1000) {
            color = "text-red-400";
        } else if (difference <= 6 * 60 * 60 * 1000) {
            color = "text-yellow-400";
        }

        return {
            text: `${hours}h ${minutes}m`,
            color,
        };
    };


    const availableOrgans = organs.filter(
        (organ) =>
            organ.status === "available" &&
            new Date(organ.expiresAt).getTime() > now
    );


    // Inventory filters
    const filteredOrgans = availableOrgans
        .filter((organ) => {
            const query = search.trim().toLowerCase();

            const matchesSearch = [
                organ.organType,
                organ.provider?.name,
                organ.location?.city,
                organ.location?.state,
            ].some((value) =>
                String(value || "")
                    .toLowerCase()
                    .includes(query)
            );

            const matchesOrgan =
                !organFilter ||
                organ.organType === organFilter;

            const matchesBlood =
                !bloodFilter ||
                organ.bloodGroup === bloodFilter;

            return (
                matchesSearch &&
                matchesOrgan &&
                matchesBlood
            );
        })
        .sort(
            (a, b) =>
                new Date(a.expiresAt) -
                new Date(b.expiresAt)
        );


    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value,
        });

        setSearched(false);
        setMatches([]);
        setMatchError("");
    };


    // Smart matching
    const handleSearch = async (event) => {
        event.preventDefault();

        setMatching(true);
        setMatchError("");
        setSearched(false);

        try {
            const response = await api.post("/matching", {
                organType: formData.organType,
                bloodGroup: formData.bloodGroup,
                urgency: formData.urgency,

                location: {
                    lat: Number(formData.lat),
                    lng: Number(formData.lng),
                },
            });

            setMatches(response.data.matches || []);
            setSubmittedCriteria({ ...formData });
            setSearched(true);
            setNow(Date.now());

        } catch (error) {
            setMatches([]);

            setMatchError(
                error.response?.data?.message ||
                "Unable to find matching organs."
            );
        } finally {
            setMatching(false);
        }
    };


    const visibleMatches = matches.filter(
        (match) =>
            match.organ?.status === "available" &&
            new Date(match.organ.expiresAt).getTime() > now
    );


    return (
        <main className="mx-auto max-w-7xl px-6 py-8">

            {/* Heading */}
            <div className="mb-8 flex items-center justify-between gap-4">

                <div>
                    <h2 className="text-2xl font-semibold">
                        Available Organs
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                        Browse organ listings across registered organ banks.
                    </p>
                </div>

                <button
                    onClick={() => {
                        fetchOrgans();
                        setSearched(false);
                        setMatches([]);
                    }}
                    disabled={loading || matching}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
                >
                    {loading ? "Refreshing..." : "Refresh"}
                </button>

            </div>


            {/* Navigation Tabs */}
            <div className="mb-7 flex gap-8 border-b border-slate-800">

                {[
                    {
                        key: "all",
                        label: "All Organs",
                    },
                    {
                        key: "matching",
                        label: "Smart Matching",
                    },
                ].map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`border-b-2 pb-3 text-sm font-medium transition ${activeTab === tab.key
                                ? "border-white text-white"
                                : "border-transparent text-slate-400 hover:text-white"
                            }`}
                    >
                        {tab.label}

                        {tab.key === "all" && !loading && (
                            <span className="ml-2 text-xs text-slate-500">
                                {availableOrgans.length}
                            </span>
                        )}
                    </button>
                ))}

            </div>


            {requestWarning && (
                <p className="mb-5 text-sm text-yellow-400">
                    {requestWarning}
                </p>
            )}


            {/* ALL ORGANS */}
            {activeTab === "all" && (
                <>

                    {/* Filters */}
                    <div className="mb-6 grid gap-4 md:grid-cols-4">

                        <div className="md:col-span-2">
                            <input
                                type="search"
                                placeholder="Search organ, city or organ bank..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                className={inputClass}
                            />
                        </div>

                        <select
                            value={organFilter}
                            onChange={(event) =>
                                setOrganFilter(event.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="">All Organ Types</option>

                            {organTypes.map((type) => (
                                <option key={type} value={type}>
                                    {type.charAt(0).toUpperCase() +
                                        type.slice(1)}
                                </option>
                            ))}
                        </select>

                        <select
                            value={bloodFilter}
                            onChange={(event) =>
                                setBloodFilter(event.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="">All Blood Groups</option>

                            {bloodGroups.map((group) => (
                                <option key={group} value={group}>
                                    {group}
                                </option>
                            ))}
                        </select>

                    </div>


                    {/* Record Count */}
                    <div className="mb-4 flex items-center justify-between">

                        <p className="text-sm text-slate-400">
                            {filteredOrgans.length} available{" "}
                            {filteredOrgans.length === 1 ? "listing" : "listings"}
                        </p>

                        <button
                            onClick={() => {
                                setSearch("");
                                setOrganFilter("");
                                setBloodFilter("");
                            }}
                            className="text-sm text-slate-400 hover:text-white"
                        >
                            Clear filters
                        </button>

                    </div>


                    {/* Inventory Table */}
                    <div className="overflow-x-auto rounded-xl border border-slate-800">

                        {loading ? (
                            <div className="p-12 text-center text-sm text-slate-400">
                                Loading available organs...
                            </div>
                        ) : error ? (
                            <div className="p-12 text-center text-sm text-red-400">
                                {error}
                            </div>
                        ) : filteredOrgans.length === 0 ? (
                            <div className="p-12 text-center">

                                <h3 className="font-medium">
                                    No organs found
                                </h3>

                                <p className="mt-2 text-sm text-slate-400">
                                    {availableOrgans.length === 0
                                        ? "No available organ listings at the moment."
                                        : "Try adjusting your search or filters."}
                                </p>

                            </div>
                        ) : (
                            <table className="w-full min-w-[900px] text-left text-sm">

                                <thead className="border-b border-slate-800 bg-slate-900 text-slate-400">

                                    <tr>
                                        {[
                                            "Organ",
                                            "Blood Group",
                                            "Organ Bank",
                                            "Location",
                                            "Time Remaining",
                                            "Action",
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

                                    {filteredOrgans.map((organ) => {
                                        const time =
                                            getTimeRemaining(
                                                organ.expiresAt
                                            );

                                        const alreadyRequested =
                                            pendingIds.includes(
                                                organ._id
                                            );

                                        return (
                                            <tr
                                                key={organ._id}
                                                className="transition hover:bg-slate-900/60"
                                            >

                                                <td className="px-5 py-5 font-medium capitalize">
                                                    {organ.organType}
                                                </td>

                                                <td className="px-5 py-5 text-slate-300">
                                                    {organ.bloodGroup}
                                                </td>

                                                <td className="px-5 py-5 text-slate-300">
                                                    {organ.provider?.name ||
                                                        "N/A"}
                                                </td>

                                                <td className="px-5 py-5">

                                                    <p className="text-slate-300">
                                                        {organ.location?.city}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {organ.location?.state}
                                                    </p>

                                                </td>

                                                <td
                                                    className={`px-5 py-5 font-medium tabular-nums ${time.color}`}
                                                >
                                                    {time.text}
                                                </td>

                                                <td className="px-5 py-5">

                                                    {alreadyRequested ? (
                                                        <Link
                                                            to="/hospital/my-requests?status=pending"
                                                            className="text-xs text-yellow-400"
                                                        >
                                                            Already Requested
                                                        </Link>
                                                    ) : (
                                                        <Link
                                                            to={`/hospital/request-organ/${organ._id}`}
                                                            className="inline-block rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800 hover:text-white"
                                                        >
                                                            Request
                                                        </Link>
                                                    )}

                                                </td>

                                            </tr>
                                        );
                                    })}

                                </tbody>

                            </table>
                        )}

                    </div>

                </>
            )}


            {/* SMART MATCHING */}
            {activeTab === "matching" && (
                <>

                    <div className="mb-6">

                        <h3 className="text-lg font-semibold">
                            Find Matching Organs
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                            Rank available listings using blood group,
                            urgency, distance and expiry.
                        </p>

                    </div>


                    <form
                        onSubmit={handleSearch}
                        className="grid gap-5 rounded-xl border border-slate-800 p-6 md:grid-cols-3"
                    >

                        <div>
                            <label className="mb-2 block text-sm text-slate-400">
                                Organ Type
                            </label>

                            <select
                                name="organType"
                                value={formData.organType}
                                onChange={handleChange}
                                disabled={matching}
                                className={inputClass}
                            >
                                {organTypes.map((type) => (
                                    <option key={type} value={type}>
                                        {type.charAt(0).toUpperCase() +
                                            type.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>


                        <div>
                            <label className="mb-2 block text-sm text-slate-400">
                                Patient Blood Group
                            </label>

                            <select
                                name="bloodGroup"
                                value={formData.bloodGroup}
                                onChange={handleChange}
                                disabled={matching}
                                className={inputClass}
                            >
                                {bloodGroups.map((group) => (
                                    <option key={group} value={group}>
                                        {group}
                                    </option>
                                ))}
                            </select>
                        </div>


                        <div>
                            <label className="mb-2 block text-sm text-slate-400">
                                Urgency
                            </label>

                            <select
                                name="urgency"
                                value={formData.urgency}
                                onChange={handleChange}
                                disabled={matching}
                                className={inputClass}
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="critical">Critical</option>
                            </select>
                        </div>


                        <div>
                            <label className="mb-2 block text-sm text-slate-400">
                                Hospital Latitude
                            </label>

                            <input
                                type="number"
                                name="lat"
                                step="any"
                                min="-90"
                                max="90"
                                required
                                disabled={matching}
                                placeholder="e.g. 28.6139"
                                value={formData.lat}
                                onChange={handleChange}
                                className={inputClass}
                            />
                        </div>


                        <div>
                            <label className="mb-2 block text-sm text-slate-400">
                                Hospital Longitude
                            </label>

                            <input
                                type="number"
                                name="lng"
                                step="any"
                                min="-180"
                                max="180"
                                required
                                disabled={matching}
                                placeholder="e.g. 77.2090"
                                value={formData.lng}
                                onChange={handleChange}
                                className={inputClass}
                            />
                        </div>


                        <div className="flex items-end">
                            <button
                                type="submit"
                                disabled={matching}
                                className="w-full rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200 disabled:opacity-50"
                            >
                                {matching
                                    ? "Finding Matches..."
                                    : "Find Matches"}
                            </button>
                        </div>

                    </form>


                    <p className="mt-3 text-xs text-slate-500">
                        Academic simulation only. Scores represent
                        project-defined ranking criteria and have no
                        clinical validity.
                    </p>


                    {matchError && (
                        <p className="mt-5 text-sm text-red-400">
                            {matchError}
                        </p>
                    )}


                    {/* Matching Results */}
                    {searched && !matching && (
                        <section className="mt-8">

                            <h3 className="mb-5 text-lg font-semibold">
                                Matching Results ({visibleMatches.length})
                            </h3>

                            {visibleMatches.length === 0 ? (
                                <div className="rounded-xl border border-slate-800 p-10 text-center text-slate-400">
                                    No listings match your criteria.
                                </div>
                            ) : (
                                <div className="space-y-4">

                                    {visibleMatches.map((match) => {
                                        const organ = match.organ;

                                        const time = getTimeRemaining(
                                            organ.expiresAt
                                        );

                                        return (
                                            <div
                                                key={organ._id}
                                                className="rounded-xl border border-slate-800 bg-slate-900/50 p-6"
                                            >

                                                <div className="flex items-start justify-between gap-4">

                                                    <div>
                                                        <h4 className="text-xl font-semibold capitalize">
                                                            {organ.organType}
                                                            {" · "}
                                                            {organ.bloodGroup}
                                                        </h4>

                                                        <p className="mt-2 text-sm text-slate-400">
                                                            {organ.provider?.name}
                                                            {" · "}
                                                            {organ.location?.city}
                                                        </p>
                                                    </div>

                                                    <div className="text-right">

                                                        <p className="text-2xl font-semibold">
                                                            {match.score}/100
                                                        </p>

                                                        <p className="text-xs text-slate-400">
                                                            Priority Score
                                                        </p>

                                                    </div>

                                                </div>


                                                <div className="mt-6 flex flex-wrap gap-8 text-sm">

                                                    <div>
                                                        <p className="text-slate-500">
                                                            Distance
                                                        </p>

                                                        <p className="mt-1">
                                                            {match.distanceKm != null
                                                                ? `${match.distanceKm} km`
                                                                : "Unavailable"}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-slate-500">
                                                            Time Remaining
                                                        </p>

                                                        <p className={`mt-1 ${time.color}`}>
                                                            {time.text}
                                                        </p>
                                                    </div>

                                                </div>


                                                {/* Score Breakdown */}
                                                {match.scoreBreakdown && (
                                                    <div className="mt-5 flex flex-wrap gap-2">

                                                        {Object.entries(
                                                            match.scoreBreakdown
                                                        ).map(([key, value]) => (
                                                            <span
                                                                key={key}
                                                                className="rounded-md bg-slate-800 px-3 py-2 text-xs capitalize text-slate-300"
                                                            >
                                                                {key.replace(
                                                                    /([A-Z])/g,
                                                                    " $1"
                                                                )}
                                                                {" +"}
                                                                {value}
                                                            </span>
                                                        ))}

                                                    </div>
                                                )}


                                                <div className="mt-6 flex justify-end border-t border-slate-800 pt-5">

                                                    {pendingIds.includes(organ._id) ? (
                                                        <Link
                                                            to="/hospital/my-requests?status=pending"
                                                            className="text-sm text-yellow-400"
                                                        >
                                                            Already Requested
                                                        </Link>
                                                    ) : (
                                                        <Link
                                                            to={`/hospital/request-organ/${organ._id}`}
                                                            state={{
                                                                criteria: submittedCriteria,
                                                            }}
                                                            className="rounded-lg border border-slate-700 px-5 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
                                                        >
                                                            Request Organ →
                                                        </Link>
                                                    )}

                                                </div>

                                            </div>
                                        );
                                    })}

                                </div>
                            )}

                        </section>
                    )}

                </>
            )}

        </main>
    );
};

export default FindOrgan;