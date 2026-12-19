import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const HospitalLayout = () => {
    const { user, logout } = useAuth();

    const navigation = [
        {
            label: "Dashboard",
            path: "/hospital",
            end: true,
        },
        {
            label: "Available Organs",
            path: "/hospital/find-organ",
        },
        {
            label: "My Requests",
            path: "/hospital/my-requests",
        },
        {
            label: "Transfers",
            path: "/hospital/transfers",
        },
    ];

    const navLinkClass = ({ isActive }) =>
        `whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition ${
            isActive
                ? "bg-slate-800 text-white"
                : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
        }`;

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* Navbar */}
            <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-900/95 backdrop-blur">

                <div className="mx-auto max-w-7xl px-6">

                    <div className="grid grid-cols-2 items-center py-4 lg:grid-cols-[1fr_auto_1fr]">

                        {/* Brand */}
                        <Link
                            to="/hospital"
                            className="justify-self-start"
                        >
                            <h1 className="text-xl font-bold">
                                OrganLink
                            </h1>

                            <p className="text-xs text-slate-400">
                                Hospital Portal
                            </p>
                        </Link>


                        {/* Desktop Navigation */}
                        <nav className="hidden items-center gap-1 lg:flex">

                            {navigation.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.end}
                                    className={navLinkClass}
                                >
                                    {item.label}
                                </NavLink>
                            ))}

                        </nav>


                        {/* User and Logout */}
                        <div className="flex items-center gap-4 justify-self-end">

                            <span className="hidden max-w-36 truncate text-sm text-slate-400 sm:block">
                                {user?.name || "Hospital"}
                            </span>

                            <button
                                onClick={logout}
                                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                            >
                                Logout
                            </button>

                        </div>

                    </div>


                    {/* Mobile Navigation */}
                    <nav className="flex items-center gap-1 overflow-x-auto border-t border-slate-800 py-3 lg:hidden">

                        {navigation.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                className={navLinkClass}
                            >
                                {item.label}
                            </NavLink>
                        ))}

                    </nav>

                </div>

            </header>


            {/* Current Hospital Page */}
            <Outlet />

        </div>
    );
};

export default HospitalLayout;