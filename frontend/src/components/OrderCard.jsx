// import { useState, useEffect, useRef } from "react";
// import "./OrderCard.css";
// import { BiUndo } from "react-icons/bi";

// const statusFlow = ["Pending", "In-Progress", "Mark Ready", "Served"];

// export default function OrderCard({
//   order,
//   onUpdate,
//   onCancel,
//   showActions = false,
//   onStatus,
//   canEdit = false,
//   canCancel = false,
// }) {
//   const [items, setItems] = useState(order.items);
//   const [editing, setEditing] = useState(false);

//   // --- Track previous items for new-item detection ---
//   const prevItemsRef = useRef(order.items);
//   const [hideOldDone, setHideOldDone] = useState(false);

//   // --- Sync items & mark new items ---
//   useEffect(() => {
//     const prevIds = prevItemsRef.current.map((i) => i.id);

//     const updatedItems = order.items.map((i) => ({
//       ...i,
//       isNew: !prevIds.includes(i.id), // mark newly added items
//     }));

//     // if any new items, hide old done items
//     if (updatedItems.some((i) => i.isNew)) setHideOldDone(true);

//     prevItemsRef.current = order.items;
//     setItems(updatedItems);
//   }, [order.items]);

//   // --- Item manipulation ---
//   const increaseQty = (id) =>
//     setItems((prev) =>
//       prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i))
//     );

//   const decreaseQty = (id) =>
//     setItems((prev) =>
//       prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, i.qty - 1) } : i))
//     );

//   const removeItem = (id) =>
//     setItems((prev) => prev.filter((i) => i.id !== id));

//   const total = items.reduce((acc, i) => acc + i.price * i.qty, 0);

//   // --- Done / Undo actions ---
//   const markAllDone = () =>
//     setItems((prev) => prev.map((i) => ({ ...i, done: true })));

//   const undoAll = () =>
//     setItems((prev) => prev.map((i) => ({ ...i, done: false })));

//   const toggleDone = (id) =>
//     setItems((prev) =>
//       prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i))
//     );

//   const handleSave = () => {
//     onUpdate({ ...order, items, total });
//     setEditing(false);
//   };

//   const hasCheckedItem = items.some((i) => i.done);
//   const allItemsDone = items.length > 0 && items.every((i) => i.done);

//   const handleUndoStatus = () => {
//     const currentIndex = statusFlow.indexOf(order.status);
//     if (currentIndex > 0) {
//       const previousStatus = statusFlow[currentIndex - 1];
//       onStatus(previousStatus);
//     }
//   };

//   // --- Determine visible items ---
//   const visibleItems = items.filter((i) => {
//     if (showActions) {
//       // Kitchen: hide old done items if new item added
//       if (hideOldDone && i.done && !i.isNew) return false;
//       return true;
//     }
//     // Waiter dashboard: hide done items
//     return !i.done;
//   });

//   return (
//     <div className="order-card">
//       {/* HEADER */}
//       <div className="order-header">
//         <strong>Table {order.table}</strong>
//         <span className={`status ${order.status.replace(/\s+/g, "-")}`}>
//           {order.status}
//         </span>
//       </div>

//       {/* ITEMS */}
//       <ul className="items-list">
//         {visibleItems.map((i) => (
//           <li key={i.id} className="kitchen-menu-item-list">
//             {showActions && order.status === "In-Progress" && (
//               <input
//                 id={`item-${i.id}`}
//                 type="checkbox"
//                 disabled={order.status !== "In-Progress"}
//                 checked={i.done || false}
//                 onChange={() => toggleDone(i.id)}
//               />
//             )}
//             <label htmlFor={`item-${i.id}`}>
//               {i.name} • Qty: {i.qty}
//             </label>
//             {editing && (
//               <span className="edit-btns">
//                 <button onClick={() => decreaseQty(i.id)}>-</button>
//                 <button onClick={() => increaseQty(i.id)}>+</button>
//                 <button onClick={() => removeItem(i.id)}>❌</button>
//               </span>
//             )}
//           </li>
//         ))}

//         {/* Kitchen action buttons */}
//         {showActions && order.status === "In-Progress" && (
//           <div className="kitchen-action">
//             <p className="checked-undo-btns">
//               {hasCheckedItem && (
//                 <button
//                   title="Click to mark all done"
//                   className="all-checked"
//                   onClick={markAllDone}
//                 >
//                   All 🗹
//                 </button>
//               )}
//               {hasCheckedItem && (
//                 <button
//                   title="Undo all done"
//                   className="undo-checked"
//                   onClick={undoAll}
//                 >
//                   Undo <BiUndo size={20} />
//                 </button>
//               )}
//             </p>
//           </div>
//         )}
//       </ul>

//       {/* FOOTER */}
//       <div className="order-footer">
//         {editing ? (
//           <div className="edit-actions">
//             <button className="save-btn" onClick={handleSave}>
//               Save
//             </button>
//             <button className="cancel-btn" onClick={() => setEditing(false)}>
//               Cancel
//             </button>
//           </div>
//         ) : (
//           <div className="edit-cancel-btn">
//             {order.status === "Pending" && (
//               <>
//                 <button
//                   className="edit-btn"
//                   onClick={() => canEdit && setEditing(true)}
//                   disabled={!canEdit}
//                   title={!canEdit ? "No permission" : "Edit Order"}
//                 >
//                   ✒️
//                 </button>

//                 <button
//                   className="cancel-btn"
//                   onClick={() => canCancel && onCancel(order.id)}
//                   disabled={!canCancel}
//                   title={!canCancel ? "No permission" : "Cancel Order"}
//                 >
//                   Cancel
//                 </button>
//               </>
//             )}
//           </div>
//         )}
//       </div>

//       {/* KITCHEN ACTIONS */}
//       {showActions && (
//         <div className="kitchen-actions">
//           {order.status !== "Pending" && (
//             <button className="undo-status" onClick={handleUndoStatus}>
//               <BiUndo size={20} />
//             </button>
//           )}
//           {order.status === "Pending" && (
//             <button
//               className="start-cooking"
//               onClick={() => onStatus("In-Progress")}
//             >
//               Start Cooking
//             </button>
//           )}
//           {order.status === "In-Progress" && (
//             <button
//               className="mark-ready"
//               disabled={!allItemsDone}
//               onClick={() => onStatus("Mark Ready")}
//               title={!allItemsDone ? "All items must be checked" : "Mark Ready"}
//             >
//               Mark Ready
//             </button>
//           )}
//           {order.status === "Mark Ready" && (
//             <button className="serve-btn" onClick={() => onStatus("Served")}>
//               Serve
//             </button>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }
import { useState, useEffect, useRef } from "react";
import { BiUndo } from "react-icons/bi";
import "./OrderCard.css";

const statusFlow = ["Pending", "In-Progress", "Mark Ready", "Served"];

export default function OrderCard({
  order,
  onUpdate,
  onCancel,
  showActions = false,
  onStatus,
  canEdit = false,
  canCancel = false,
}) {
  const [items, setItems] = useState(order.items);

  // sync items with order
  useEffect(() => {
    setItems(order.items);
  }, [order.items]);

  // --- toggle done ---
  const toggleDone = (id) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, done: !i.done, hidden: !i.done } : i
      )
    );
    onUpdate && onUpdate({ ...order, items: items.map(i => i.id === id ? { ...i, done: !i.done } : i) });
  };

  // --- all done / undo ---
  const markAllDone = () =>
    setItems((prev) =>
      prev.map((i) => ({ ...i, done: true, hidden: true }))
    );
  const undoAll = () =>
    setItems((prev) => prev.map((i) => ({ ...i, done: false, hidden: false })));

  const hasCheckedItem = items.some((i) => i.done);
  const allItemsDone = items.length > 0 && items.every((i) => i.done);

  const handleUndoStatus = () => {
    const currentIndex = statusFlow.indexOf(order.status);
    if (currentIndex > 0) {
      const previousStatus = statusFlow[currentIndex - 1];
      onStatus(previousStatus);
    }
  };

  // visible items: hide hidden ones
  const visibleItems = items.filter(i => !i.hidden);

  return (
    <div className="order-card">
      <div className="order-header">
        <strong>Table {order.table}</strong>
        <span className={`status ${order.status.replace(/\s+/g, "-")}`}>
          {order.status}
        </span>
      </div>

      <ul className="items-list">
        {visibleItems.map((i) => (
          <li key={i.id} className="kitchen-menu-item-list">
            {showActions && order.status === "In-Progress" && (
              <input
                type="checkbox"
                checked={i.done || false}
                onChange={() => toggleDone(i.id)}
              />
            )}
            <label>
              {i.name} • Qty: {i.qty}
            </label>
          </li>
        ))}

        {showActions && order.status === "In-Progress" && (
          <div className="kitchen-action">
            {hasCheckedItem && (
              <>
                <button onClick={markAllDone}>All 🗹</button>
                <button onClick={undoAll}>
                  Undo <BiUndo size={20} />
                </button>
              </>
            )}
          </div>
        )}
      </ul>

      {showActions && (
        <div className="kitchen-actions">
          {order.status !== "Pending" && (
            <button className="undo-status" onClick={handleUndoStatus}>
              <BiUndo size={20} />
            </button>
          )}
          {order.status === "Pending" && (
            <button onClick={() => onStatus("In-Progress")}>Start Cooking</button>
          )}
          {order.status === "In-Progress" && (
            <button
              disabled={!allItemsDone}
              onClick={() => onStatus("Mark Ready")}
            >
              Mark Ready
            </button>
          )}
          {order.status === "Mark Ready" && (
            <button onClick={() => onStatus("Served")}>Serve</button>
          )}
        </div>
      )}
    </div>
  );
}