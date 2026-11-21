import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import InflationCalculator from "./pages/InflationCalculator";
import Trends from "./pages/Trends";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import MyDashboard from "./pages/MyDashboard";

function NotFound() {
  return <p className="p-6 text-center text-gray-600">Page not found.</p>;
}

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      {/* Removed the max-w-4xl and p-4 so the Dashboard can stretch full width like Phase 1 */}
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/compare" element={<Dashboard />} />
          <Route path="/history" element={<Dashboard />} />
          <Route path="/calculator" element={<InflationCalculator />} />
          <Route path="/trends" element={<Trends />} />

          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/my-dashboard"
            element={
              <ProtectedRoute>
                <MyDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}