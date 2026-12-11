import { Navigate, Route, Routes } from "react-router-dom";

import { AdminProvider } from "./context/AdminContext";
import { AuthProvider, useAuth } from "./context/AuthContext";

import Sidebar from "./components/common/Sidebar";
import Header from "./components/common/Header";

import AIAnalytics from "./pages/AIAnalytics";
import Categories from "./pages/Categories";
import Coupons from "./pages/Coupons";
import Dashboard from "./pages/Dashboard";
import DeliveryPartners from "./pages/DeliveryPartners";
import Foods from "./pages/Foods";
import Login from "./pages/Login";
import Offers from "./pages/Offers";
import Orders from "./pages/Orders";
import Payments from "./pages/Payments";
import RestaurantDetails from "./pages/RestaurantDetails";
import Restaurants from "./pages/Restaurants";
import Revenue from "./pages/Revenue";
import Reviews from "./pages/Reviews";
import Settings from "./pages/Settings";
import SupportTickets from "./pages/SupportTickets";
import Users from "./pages/Users";

const ProtectedLayout = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="cc-app-loading">
        <div className="cc-loading-card">
          <div className="cc-loading-spinner" />
          <h2>CraveCraft Admin</h2>
          <p>Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="cc-admin-layout">
      <Sidebar />

      <div className="cc-main-area">
        <Header />

        <main className="cc-main-content">
          <Routes>
            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/users"
              element={<Users />}
            />

            <Route
              path="/restaurants"
              element={<Restaurants />}
            />

            <Route
              path="/restaurants/:id"
              element={<RestaurantDetails />}
            />

            <Route
              path="/foods"
              element={<Foods />}
            />

            <Route
              path="/categories"
              element={<Categories />}
            />

            <Route
              path="/orders"
              element={<Orders />}
            />

            <Route
              path="/payments"
              element={<Payments />}
            />

            <Route
              path="/coupons"
              element={<Coupons />}
            />

            <Route
              path="/offers"
              element={<Offers />}
            />

            <Route
              path="/reviews"
              element={<Reviews />}
            />

            <Route
              path="/delivery-partners"
              element={<DeliveryPartners />}
            />

            <Route
              path="/revenue"
              element={<Revenue />}
            />

            <Route
              path="/ai-analytics"
              element={<AIAnalytics />}
            />

            <Route
              path="/support-tickets"
              element={<SupportTickets />}
            />

            <Route
              path="/settings"
              element={<Settings />}
            />

            <Route
              path="/"
              element={
                <Navigate
                  to="/dashboard"
                  replace
                />
              }
            />

            <Route
              path="*"
              element={
                <div className="cc-page">
                  <div className="cc-page-empty">
                    <h1>404</h1>
                    <p>
                      The requested admin page was
                      not found.
                    </p>
                  </div>
                </div>
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AdminProvider>
        <Routes>
          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/*"
            element={<ProtectedLayout />}
          />
        </Routes>
      </AdminProvider>
    </AuthProvider>
  );
};

export default App;