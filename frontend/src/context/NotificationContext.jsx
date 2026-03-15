import { createContext, useState } from "react";
import "./NotificationContext.css";

export const NotificationContext = createContext();

export default function NotificationProvider({ children }) {
  const [messages, setMessages] = useState([]);

  const addNotification = (msg) => {
    const id = Date.now();

    // latest notification on top
    setMessages((prev) => [{ id, msg }, ...prev]);

    setTimeout(() => {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }, 3000);
  };

  return (
    <NotificationContext.Provider value={{ addNotification }}>
      {children}

      <div className="msg-box">
        {messages.map((m) => (
          <div className="order-msg" key={m.id}>
            <strong>{m.msg}</strong>
            <div className="sub-text">Ordered Successfully</div>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}
