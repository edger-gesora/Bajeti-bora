import { Routes, Route, Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { BrandBar } from "./components/PublicLayout";
import Landing from "./pages/Landing";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import InflationCalculator from "./pages/InflationCalculator";
import Trends from "./pages/Trends";
import Debts from "./pages/Debts";

function NotFound() {
  return <p className="p-6 text-center text-gray-600">Page not found.</p>;
}

/* Pages inside the app: show the full Navbar */
function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/compare" element={<Dashboard />} />
          <Route path="/history" element={<Dashboard />} />
          <Route path="/calculator" element={<InflationCalculator />} />
          <Route path="/trends" element={<Trends />} />
          <Route path="/debts" element={<Debts />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}
