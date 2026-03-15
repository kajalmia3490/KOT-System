import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/AdminDashboard";
import WaiterDashboard from "./pages/waiter/WaiterDashboard";
import KitchenDashboard from "./pages/kitchen/KitchenDashboard";

export default function App() {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        {/* Login */}
        <Route
          path="/"
          element={
            user ? (
              <Navigate to={`/${user.role.toLowerCase()}`} replace />
            ) : (
              <Login />
            )
          }
        />

        {/* Admin */}
        <Route
          path="/admin"
          element={
            user?.role === "Admin" ? (
              <AdminDashboard currentRole={user.role} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Waiter */}
        <Route
          path="/waiter"
          element={
            user?.role === "Admin" || user?.role === "Waiter" ? (
              <WaiterDashboard currentRole={user.role} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Kitchen */}
        <Route
          path="/kitchen"
          element={
            user?.role === "Admin" || user?.role === "Kitchen" ? (
              <KitchenDashboard currentRole={user.role} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Not Found */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
