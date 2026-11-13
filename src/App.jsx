import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import InflationCalculator from "./pages/InflationCalculator";
import Trends from "./pages/Trends";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/compare" element={<Dashboard />} />
      <Route path="/history" element={<Dashboard />} />
      <Route path="/calculator" element={<InflationCalculator />} />
      <Route path="/trends" element={<Trends />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;