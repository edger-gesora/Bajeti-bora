import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import InflationCalculator from "./pages/InflationCalculator";
import Trends from "./pages/Trends";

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
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}