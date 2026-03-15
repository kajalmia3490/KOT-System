import { useContext } from "react";
import { OrderContext } from "../../context/OrderContext";
import { NotificationContext } from "../../context/NotificationContext";
import OrderCard from "../../components/OrderCard";
import { useNavigate } from "react-router-dom";
import "./KitchenDashboard.css";
import UserMenu from "../LogoutButton";

export default function KitchenDashboard({ currentRole }) {
  const { orders, setOrders, updateOrderStatus } = useContext(OrderContext);
  const { addNotification } = useContext(NotificationContext);

  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user")) || {
    canEdit: false,
    canCancel: false,
  };

  // ---------------- LOGOUT ----------------
  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  // ---------------- STATUS CHANGE ----------------
  const changeStatus = (id, status) => {
    updateOrderStatus(id, status);
    addNotification(`Order #${id} status changed to ${status}`);
  };

  // ---------------- UPDATE ORDER ----------------
  const handleUpdateOrder = (updatedOrder) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
    );
    addNotification(`Order #${updatedOrder.id} updated successfully`);
  };

  // ---------------- CANCEL ORDER ----------------
  const handleCancelOrder = (orderId) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    addNotification(`Order #${orderId} cancelled successfully`);
  };

  return (
    <div className="container">
      {/* HEADER */}
      <header
        style={{
          justifyContent: "space-between",
          display: "flex",
          alignItems: "center",
          marginBottom: "1rem",
        }}
      >
        <h4 style={{ fontSize: "16px" }}>
          Dashboard / <span style={{ color: "gray" }}>{currentRole}</span>
        </h4>
        <div className="current-user">
          <label>{currentUser.username}</label>
          <UserMenu user={currentUser} logout={logout} />
        </div>
      </header>

      {/* ORDERS GRID */}
      <div className="orders-grid">
        {orders.length === 0 ? (
          <p style={{ color: "gray" }}>No orders available</p>
        ) : (
          orders.map((o) => (
            <OrderCard
              key={o.id}
              order={o}
              showActions={true}
              onUpdate={currentUser.canEdit ? handleUpdateOrder : undefined}
              onCancel={currentUser.canCancel ? handleCancelOrder : undefined}
              canEdit={currentUser.canEdit}
              onStatus={(status) => changeStatus(o.id, status)}
            />
          ))
        )}
      </div>
    </div>
  );
}
