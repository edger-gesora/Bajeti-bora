
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import InflationCalculator from './pages/InflationCalculator.jsx'
import Trends from './pages/Trends.jsx'

function NotFound() {
  return <p className="p-6 text-center text-gray-600">Page not found.</p>
}

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="mx-auto max-w-4xl p-4">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/calculator" element={<InflationCalculator />} />
          <Route path="/trends" element={<Trends />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}
import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import "./App.css";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/compare" element={<Dashboard />} />
      <Route path="/history" element={<Dashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

