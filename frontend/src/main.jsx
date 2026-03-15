import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";
import OrderProvider from "./context/OrderContext";
import NotificationProvider from "./context/NotificationContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <NotificationProvider>
    <OrderProvider>
      <App />
    </OrderProvider>
  </NotificationProvider>,
);
