import { Routes, Route, Outlet, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { BrandBar } from "./components/PublicLayout";
import Landing from "./pages/Landing";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import InflationCalculator from "./pages/InflationCalculator";
import MyDashboard from "./pages/MyDashboard";
import Debts from "./pages/Debts";
import Products from "./pages/Products";
import ShoppingList from "./pages/ShoppingList";
import Budget from "./pages/Budget";
import SavingsGoals from "./pages/SavingsGoals";

function NotFound() {
  return <p className="p-6 text-center text-gray-600">Page not found.</p>;
}

function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>
        <Outlet />
      </main>
    </div>
  );
}

function AuthLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <BrandBar />
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/about" element={<About />} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      <Route element={<AppLayout />}>
        <Route path="/home" element={<Dashboard />} />
        <Route path="/compare" element={<Dashboard />} />
        <Route path="/history" element={<Dashboard />} />

        <Route path="/calculator" element={<InflationCalculator />} />
        <Route path="/trends" element={<Navigate to="/calculator" replace />} />

        {/* Smart Shopping & Supermarket Price Comparison Routes */}
        <Route path="/products" element={<Products />} />
        <Route path="/shopping-list" element={<ShoppingList />} />

        <Route
          path="/my-dashboard"
          element={
            <ProtectedRoute>
              <MyDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/budget"
          element={
            <ProtectedRoute>
              <Budget />
            </ProtectedRoute>
          }
        />

        <Route
          path="/debts"
          element={
            <ProtectedRoute>
              <Debts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/savings"
          element={
            <ProtectedRoute>
              <SavingsGoals />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}