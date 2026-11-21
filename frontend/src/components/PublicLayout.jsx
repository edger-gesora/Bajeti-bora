import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Logo() {
  return (
    <span className="flex items-center gap-2">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-xl text-white">
        B
      </span>
      <span className="text-xl font-extrabold tracking-tight">
        Bajeti <span className="text-green-700">Bora</span>
      </span>
    </span>
  );
}

/* Logo-only bar used above the Login and Signup forms */
export function BrandBar() {
  return (
    <header className="border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" aria-label="Bajeti Bora home">
          <Logo />
        </Link>
        <Link
          to="/"
          className="text-sm font-semibold text-gray-500 transition hover:text-green-700"
        >
          ← Back to home
        </Link>
      </div>
    </header>
  );
}

/* Header for the Landing and About pages */
export function PublicHeader() {
  const { isLoggedIn } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <Link to="/" aria-label="Bajeti Bora home">
          <Logo />
        </Link>

        <nav className="flex items-center gap-4 text-sm font-semibold sm:gap-6">
          <Link to="/about" className="text-gray-600 transition hover:text-green-700">
            About
          </Link>
          <Link
            to="/home"
            className="hidden text-gray-600 transition hover:text-green-700 sm:inline"
          >
            Explore prices
          </Link>

          {isLoggedIn ? (
            <Link
              to="/my-dashboard"
              className="rounded-full bg-green-700 px-4 py-2 text-white transition hover:bg-green-900"
            >
              My budget
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 transition hover:text-green-700">
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-full bg-green-700 px-4 py-2 text-white transition hover:bg-green-900"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm sm:flex-row">
        <p>© {new Date().getFullYear()} Bajeti Bora. All rights reserved.</p>
        <nav className="flex gap-6">
          <Link to="/about" className="transition hover:text-green-400">About</Link>
          <Link to="/login" className="transition hover:text-green-400">Log in</Link>
          <Link to="/signup" className="transition hover:text-green-400">Sign up</Link>
        </nav>
      </div>
      <p className="border-t border-gray-800 px-5 py-4 text-center text-xs text-gray-500">
        Figures in the app are estimates for planning, not professional financial advice.
      </p>
    </footer>
  );
}