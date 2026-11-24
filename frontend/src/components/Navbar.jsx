import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { pathname } = useLocation();
  const { isLoggedIn, user } = useAuth();

  const links = [
    { name: "Home", path: "/home" },
    { name: "Compare", path: "/compare" },
    { name: "History", path: "/history" },
    {
      name: "Inflation & Trends",
      path: "/calculator",
      matchPaths: ["/calculator", "/trends"],
    },
    ...(isLoggedIn
      ? [
          { name: "My Dashboard", path: "/my-dashboard" },
          { name: "Monthly Budget", path: "/budget" },
          { name: "Debts", path: "/debts" },
          { name: "Savings", path: "/savings" },
        ]
      : []),
  ];

  const isLinkActive = (link) =>
    link.matchPaths ? link.matchPaths.includes(pathname) : pathname === link.path;

  const initial = user?.name?.trim()?.[0]?.toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 lg:px-8">
        <Link to="/home" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-xl text-white">
            B
          </div>
          <span className="text-xl font-extrabold tracking-tight">
            Bajeti <span className="text-green-700">Bora</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className={`text-sm font-semibold transition ${
                isLinkActive(link)
                  ? "text-green-700"
                  : "text-gray-500 hover:text-green-700"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full bg-gray-100 px-3 py-2 text-sm font-medium text-gray-600 sm:flex">
            <span>📍</span>
            <span>Nairobi</span>
          </div>

          {isLoggedIn ? (
            <Link
              to="/my-dashboard"
              aria-label="My dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-bold text-green-800"
            >
              {initial}
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-gray-600 transition hover:text-green-700"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-full bg-green-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-green-900"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>

      {/* MOBILE NAVIGATION */}
      <div className="flex gap-6 overflow-x-auto border-t border-gray-100 px-5 py-3 md:hidden">
        {links.map((link) => (
          <Link
            key={link.name}
            to={link.path}
            className={`whitespace-nowrap text-sm font-semibold transition ${
              currentPath === link.path
                ? "text-green-700"
                : "text-gray-500 hover:text-green-700"

              isLinkActive(link) ? "text-green-700" : "text-gray-500"
            }`}
          >
            {link.name}
          </Link>
        ))}

        {!isLoggedIn && (
          <Link
            to="/login"
            className="whitespace-nowrap text-sm font-semibold text-green-700"
          >
            Log in
          </Link>
        )}
      </div>
    </header>
  );
}
