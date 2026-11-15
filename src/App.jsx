
import { Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import InflationCalculator from './pages/InflationCalculator.jsx'
import Trends from './pages/Trends.jsx'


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

const linkClass = ({ isActive }) =>
  `px-3 py-2 rounded-md text-sm font-medium ${
    isActive ? 'bg-green-600 text-white' : 'text-gray-700 hover:bg-green-100'
  }`

function NotFound() {
  return <p className="p-6 text-center text-gray-600">Page not found.</p>
}


export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-2 p-3">
          <span className="mr-4 text-lg font-bold text-green-700">Bajeti Bora</span>
          <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
          <NavLink to="/calculator" className={linkClass}>Calculator</NavLink>
          <NavLink to="/trends" className={linkClass}>Trends</NavLink>
        </nav>
      </header>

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

export default App;
