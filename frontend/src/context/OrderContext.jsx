// import { createContext, useState } from "react";

// export const OrderContext = createContext();

// export default function OrderProvider({ children }) {
//   const [orders, setOrders] = useState([]);

//   // ---------------- ADD NEW ORDER ----------------
//   const addOrder = (order) => {
//     setOrders((prev) => {
//       const existing = prev.find((o) => o.id === order.id);

//       if (existing) {
//         const existingItemIds = existing.items.map((i) => i.id);

//         // Old items: যদি done থাকে → hidden true
//         const updatedOldItems = existing.items.map((item) =>
//           item.done ? { ...item, hidden: true } : item
//         );

//         // Only truly new items add করবো
//         const newItems = order.items
//           .filter((item) => !existingItemIds.includes(item.id))
//           .map((item) => ({
//             ...item,
//             done: false,
//             hidden: false,
//           }));

//         return prev.map((o) =>
//           o.id === order.id
//             ? {
//               ...o,
//               ...order,
//               items: [...updatedOldItems, ...newItems],
//             }
//             : o
//         );
//       }

//       // First time order
//       return [
//         ...prev,
//         {
//           ...order,
//           items: order.items.map((i) => ({
//             ...i,
//             done: false,
//             hidden: false,
//           })),
//         },
//       ];
//     });
//   };

//   // ---------------- UPDATE STATUS ----------------
//   const updateOrderStatus = (id, status) => {
//     setOrders((prev) =>
//       prev.map((o) => (o.id === id ? { ...o, status } : o))
//     );
//   };

//   // ---------------- CANCEL ORDER ----------------
//   const cancelOrder = (id) => {
//     setOrders((prev) => prev.filter((o) => o.id !== id));
//   };

//   // ---------------- SEND TO CASH ----------------
//   const sendToCash = (id) => {
//     setOrders((prev) => prev.filter((o) => o.id !== id));
//   };

//   return (
//     <OrderContext.Provider
//       value={{
//         orders,
//         setOrders,
//         addOrder,
//         updateOrderStatus,
//         cancelOrder,
//         sendToCash,
//       }}
//     >
//       {children}
//     </OrderContext.Provider>
//   );
// }

import { createContext, useState } from "react";

export const OrderContext = createContext();

export default function OrderProvider({ children }) {
  const [orders, setOrders] = useState([]);

  // ---------------- ADD / UPDATE ORDER ----------------
  const addOrder = (order) => {
    setOrders((prev) => {
      const existing = prev.find((o) => o.id === order.id);

      if (existing) {
        const existingItemIds = existing.items.map((i) => i.id);

        // old items: if done → hidden
        const updatedOldItems = existing.items.map((item) =>
          item.done ? { ...item, hidden: true } : item
        );

        // only new items add
        const newItems = order.items
          .filter((item) => !existingItemIds.includes(item.id))
          .map((item) => ({
            ...item,
            done: false,
            hidden: false,
          }));

        return prev.map((o) =>
          o.id === order.id
            ? {
              ...o,
              ...order,
              items: [...updatedOldItems, ...newItems],
            }
            : o
        );
      }

      // first time order
      return [
        ...prev,
        {
          ...order,
          items: order.items.map((i) => ({
            ...i,
            done: false,
            hidden: false,
          })),
        },
      ];
    });
  };

  // ---------------- UPDATE STATUS ----------------
  const updateOrderStatus = (id, status) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
            ...o,
            status,
            items: status === "Served"
              ? o.items.map((i) => ({ ...i, hidden: true })) // hide all if served
              : o.items,
          }
          : o
      )
    );
  };

  // ---------------- CANCEL ORDER ----------------
  const cancelOrder = (id) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  // ---------------- SEND TO CASH ----------------
  const sendToCash = (id) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        setOrders,
        addOrder,
        updateOrderStatus,
        cancelOrder,
        sendToCash,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}