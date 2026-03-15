import { useState, useContext, useEffect } from "react";
import { OrderContext } from "../../context/OrderContext";
import { NotificationContext } from "../../context/NotificationContext";
import "./WaiterDashboard.css";
import { useNavigate } from "react-router-dom";
import UserMenu from "../LogoutButton";
import ConfirmModal from "../../components/ConfirmModal";
import { BiGrid, BiListUl, BiRefresh } from "react-icons/bi";

export default function WaiterDashboard({ currentRole }) {
  const { orders, addOrder, sendToCash } = useContext(OrderContext);
  const { addNotification } = useContext(NotificationContext);
  const [tableNumber, setTableNumber] = useState("");
  const [menuSearch, setMenuSearch] = useState("");
  const [selectedOutlet, setSelectedOutlet] = useState("");
  const [recentOrder, setRecentOrder] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationMsg, setValidationMsg] = useState("");
  const [viewType, setViewType] = useState("grid");
  const [menu, setMenu] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [placeholder, setPlaceholder] = useState("");

  const placeholderTexts = [
    "Search Menu...",
    "Search Pizza...",
    "Search Burger...",
    "Search Drinks...",
  ];

  // typing animation for search placeholder
  useEffect(() => {
    let textIndex = 0;
    let wordIndex = 0;
    let typingInterval;

    function startTyping() {
      const currentWord = placeholderTexts[wordIndex];

      typingInterval = setInterval(() => {
        if (textIndex < currentWord.length) {
          setPlaceholder(currentWord.slice(0, textIndex + 1));
          textIndex++;
        } else {
          clearInterval(typingInterval);
          setTimeout(() => {
            textIndex = 0;
            wordIndex = (wordIndex + 1) % placeholderTexts.length;
            startTyping();
          }, 1500);
        }
      }, 120);
    }

    if (!menuSearch) startTyping();

    return () => clearInterval(typingInterval);
  }, [menuSearch]);

  // fetch menu
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/menu");
        const data = await res.json();
        const formattedMenu = data.map((item) => ({
          id: item.repid,
          name: item.repname,
          price: item.price,
          pos: item.outlet,
        }));
        setMenu(formattedMenu);
      } catch (err) {
        console.error("Menu fetch error:", err);
      }
    };
    fetchMenu();
  }, []);

  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user")) || {
    canEdit: false,
    canCancel: false,
  };

  const outlets = [...new Set(menu.map((item) => item.pos))];
  const selectedOrder =
    recentOrder.find((o) => o.id === selectedOrderId) ||
    orders.find((o) => o.id === selectedOrderId);

  const filteredMenu = menu
    .filter((item) =>
      item.name.toLowerCase().includes(menuSearch.toLowerCase())
    )
    .filter((item) => (selectedOutlet ? item.pos === selectedOutlet : true));

  const canEdit =
    selectedOrder &&
    ["Pending", "In-Progress", "Mark Ready", "Served"].includes(selectedOrder.status);

  // ---------------- ADD ITEM ----------------
  // ---------------- ADD ITEM ----------------
  const addItem = (item) => {
    if (!tableNumber) {
      setValidationMsg("Please select a table number.");
      setShowValidationModal(true);
      return;
    }

    let existingOrder =
      recentOrder.find((o) => o.table === tableNumber) ||
      orders.find((o) => o.table === tableNumber);

    if (existingOrder) {

      if (!["Pending", "In-Progress", "Mark Ready", "Served"].includes(existingOrder.status)) {
        setValidationMsg("Editing not allowed.");
        setShowValidationModal(true);
        return;
      }

      const updatedOrder = {
        ...existingOrder,
        items: (() => {
          let baseItems = existingOrder.items;

          // Served হলে পুরানো item lock
          if (existingOrder.status === "Served") {
            baseItems = baseItems.map(i => ({ ...i, locked: true }));
          }

          const exists = baseItems.find(i => i.id === item.id);

          return exists
            ? baseItems.map(i =>
              i.id === item.id && !i.locked
                ? { ...i, qty: i.qty + 1, sent: false }
                : i
            )
            : [...baseItems, { ...item, qty: 1, sent: false, locked: false, done: false }];
        })()
      };

      // Update recentOrder
      setRecentOrder(prev => {
        const found = prev.find(o => o.id === updatedOrder.id);
        if (found) {
          return prev.map(o => o.id === updatedOrder.id ? updatedOrder : o);
        }
        return [updatedOrder, ...prev];
      });

      setSelectedOrderId(updatedOrder.id);
      return;
    }

    // NEW ORDER
    const newOrder = {
      id: Date.now(),
      table: tableNumber,
      items: [{ ...item, qty: 1, sent: false, done: false, locked: false }],
      status: "Pending",
      isSplit: false,
    };

    setRecentOrder([newOrder, ...recentOrder]);
    setSelectedOrderId(newOrder.id);
  };

  // ---------------- PLACE ORDER ----------------
  const placeOrder = async () => {
    if (!selectedOrder) {
      setValidationMsg("Please select a table.");
      setShowValidationModal(true);
      return;
    }

    // news items only
    const newItems = selectedOrder.items.filter((i) => !i.sent);
    if (newItems.length === 0) {
      setValidationMsg("No new items to send.");
      setShowValidationModal(true);
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/kotOrder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          table: selectedOrder.table,
          items: newItems,
          waiter: currentUser.username,
        }),
      });

      if (!response.ok) {
        let data;
        try {
          data = await response.json();
        } catch {
          data = { message: await response.text() };
        }
        throw new Error(data.message || "Failed to place KOT order");
      }

      // Update context correctly
      addOrder(selectedOrder);

      // mark items as sent
      setRecentOrder((prev) =>
        prev.map((o) =>
          o.id === selectedOrder.id
            ? {
              ...o,
              items: o.items.map((i) => (!i.sent ? { ...i, sent: true } : i)),
            }
            : o
        )
      );

      addNotification(`Order placed for Table #${selectedOrder.table}`);

      setSelectedOrderId(null);
      setTableNumber("");
    } catch (err) {
      setValidationMsg(err.message);
      setShowValidationModal(true);
    }
  };

  // ---------------- INCREMENT / DECREMENT / REMOVE ----------------
  const increaseQty = (item) => {
    if (!canEdit) return;
    setRecentOrder((prev) =>
      prev.map((o) =>
        o.id === selectedOrderId
          ? {
            ...o,
            items: o.items.map((i) =>
              i.id === item.id ? { ...i, qty: i.qty + 1 } : i
            ),
          }
          : o
      )
    );
  };

  const decreaseQty = (item) => {
    if (!canEdit) return;
    setRecentOrder((prev) =>
      prev.map((o) =>
        o.id === selectedOrderId
          ? {
            ...o,
            items: o.items.map((i) =>
              i.id === item.id ? { ...i, qty: Math.max(1, i.qty - 1) } : i
            ),
          }
          : o
      )
    );
  };

  const removeItem = (item) => {
    if (!canEdit) return;
    setRecentOrder((prev) =>
      prev.map((o) =>
        o.id === selectedOrderId
          ? { ...o, items: o.items.filter((i) => i.id !== item.id) }
          : o
      )
    );
  };

  // ---------------- SEND TO CASH ----------------
  const handleSendToCash = (orderId) => {
    sendToCash(orderId);
    addNotification(`Table #${selectedOrder.table} sent to Cash`);
    setSelectedOrderId(null);
    setTableNumber("");
  };

  // handle back to order
  const handleBackToOrder = (order) => {
    const updatedOrder = {
      ...order,
      status: "Pending",
      isSplit: true,
      items: order.items.map(i => ({
        ...i,
        done: true,
        locked: true,
      }))
    };

    addOrder(updatedOrder);
  };

  // ---------------- LOGOUT / REFRESH ----------------
  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setTableNumber("");
      setMenuSearch("");
      setSelectedOutlet("");
      setRecentOrder([]);
      setSelectedOrderId(null);
      setIsRefreshing(false);
    }, 800);
  };

  return (
    <>
      {isRefreshing && (
        <div className="refresh-overlay">
          <div className="wave"></div>
        </div>
      )}

      <div className="waiter-container w-box">
        <div className="container-left">
          {/* HEADER */}
          <header className="dash-header">
            <h4>
              Dashboard / <span>{currentRole}</span>
            </h4>
            <div className="current-user">
              <label>{currentUser.username}</label>
              <UserMenu
                user={currentUser}
                logout={logout}
              />
            </div>
          </header>

          {/* SEARCH */}
          <div className="search-bar">
            <input
              className="tbl-no"
              type="number"
              placeholder="Table No"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
            />
            <select
              className="select-outlet-name"
              value={selectedOutlet}
              onChange={(e) => setSelectedOutlet(e.target.value)}
            >
              <option value="">All Menu</option>
              {outlets.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
            <input
              className="menu-search"
              placeholder={placeholder}
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
            />
          </div>

          {/* TABLES */}
          <p className="tables-head">Tables: </p>
          <div className="tables">
            {orders
              .filter((o) => o.status !== "Ready to Serve")
              .map((o) => (
                <button
                  key={o.id}
                  onClick={() => { setSelectedOrderId(o.id); setTableNumber(o.table); setSelectedOutlet(o.outlet) }}
                  className={`table-btn ${o.status}`}
                  title={`Table ${o.table} - ${o.status}`}
                >
                  {o.table}
                  <span className="status-text">
                    <br />
                    {o.status}
                  </span>
                </button>
              ))}
          </div>

          {/* VIEW / REFRESH */}
          <div className="view-toggle">
            <button
              title="Grid View"
              className={viewType === "grid" ? "active" : ""}
              onClick={() => setViewType("grid")}
            >
              <BiGrid size={25} />
            </button>
            <button
              title="List View"
              className={viewType === "list" ? "active" : ""}
              onClick={() => setViewType("list")}
            >
              <BiListUl size={25} />
            </button>
            <button title="Refresh" onClick={handleRefresh}>
              <BiRefresh size={25} />
            </button>
          </div>

          {/* MENU LIST */}
          <ul className={`menu-lists ${viewType}`}>
            {filteredMenu.map((item, index) => {
              const addedItem = selectedOrder?.items?.find(i => i.id === item.id);
              return (
                <li key={index}>
                  {item.name}
                  {addedItem ? (
                    <span style={{ fontSize: "10px", color: "green", fontWeight: "bold" }} title="Quantity">
                      {" "}Qty: {addedItem.qty}
                    </span>
                  ) : (
                    <label className="add-btn" title="Add Item" onClick={() => addItem(item)}>➕</label>
                  )}
                  <span title="Price" className="price">{item.price}TK</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* RIGHT PANEL */}
        <div className="container-right">
          <h4>Ordered (Item x Qty = Amount)</h4>
          <div className="ordered-items" style={{ height: "400px" }}>
            <p style={{ display: "flex", justifyContent: "space-between", marginTop: "5px", alignItems: "center" }}>
              <label>Table No: {tableNumber}</label>
              <select style={{ padding: "5px 10px", border: "1px solid gainsboro" }}>
                <option value="Restaurant">Restaurant</option>
                {outlets.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </p>

            {/* {selectedOrder ? (
              <ul>
                {selectedOrder.items
                  .filter(i => !i.done)
                  .map((i) => (
                    <li key={i.id} className="listed-item">
                      {i.name} - {i.price} x {i.qty} = {i.qty * i.price} TK
                      <p className="incre-decre-btn-group">
                        <button disabled={!canEdit || i.locked} onClick={() => decreaseQty(i)}>-</button>
                        <button disabled={!canEdit || i.locked} onClick={() => increaseQty(i)}>+</button>
                        <span
                          style={{
                            cursor: canEdit ? "pointer" : "not-allowed",
                            paddingLeft: "1rem",
                            opacity: canEdit ? 1 : 0.4,
                          }}
                          onClick={() => canEdit && removeItem(i)}
                        >❌</span>
                      </p>
                    </li>
                  ))}
              </ul>
            ) : (
              <p style={{ color: "gray" }}>Take a table to view order</p>
            )} */}
            {selectedOrder ? (
              <ul>
                {selectedOrder.items
                  .filter(i => !i.done && !i.hidden) // hide done items from kitchen
                  .map((i) => (
                    <li key={i.id} className="listed-item">
                      {i.name} - {i.price} x {i.qty} = {i.qty * i.price} TK
                      <p className="incre-decre-btn-group">
                        <button disabled={!canEdit || i.locked} onClick={() => decreaseQty(i)}>-</button>
                        <button disabled={!canEdit || i.locked} onClick={() => increaseQty(i)}>+</button>
                        <span
                          style={{
                            cursor: canEdit ? "pointer" : "not-allowed",
                            paddingLeft: "1rem",
                            opacity: canEdit ? 1 : 0.4,
                          }}
                          onClick={() => canEdit && removeItem(i)}
                        >❌</span>
                      </p>
                    </li>
                  ))}
              </ul>
            ) : (
              <p style={{ color: "gray" }}>Take a table to view order</p>
            )}
          </div>

          {selectedOrder && (
            <>
              <p className="total-amount">
                <strong>Total Amount: </strong>
                {selectedOrder.items.reduce((acc, i) => acc + i.price * i.qty, 0)} TK
              </p>
              <p><strong>Status: </strong>{selectedOrder.status}</p>
            </>
          )}

          <p className="kot-cash-btn-group">
            <button className={`kot-btn ${selectedOrder?.status === "Served" ? "disabled-btn" : ""}`} disabled={!canEdit} onClick={() => setShowConfirm(true)}>KOT Order</button>
            {selectedOrder?.status === "Served" && (
              <>
                <button
                  className="back-btn"
                  onClick={() => handleBackToOrder(selectedOrder)}
                >
                  Back To Order
                </button>

                <button
                  className="cash-btn"
                  onClick={() => handleSendToCash(selectedOrder.id)}
                >
                  Send To Cash
                </button>
              </>
            )}
          </p>
        </div>

        {/* MODALS */}
        <ConfirmModal
          show={showConfirm}
          title="Confirm Order"
          message="Do you want to place this order?"
          onConfirm={() => { placeOrder(); setShowConfirm(false); }}
          onCancel={() => setShowConfirm(false)}
        />
        <ConfirmModal
          show={showValidationModal}
          title="Invalid Action"
          message={validationMsg}
          onConfirm={() => setShowValidationModal(false)}
          onCancel={() => setShowValidationModal(false)}
        />
      </div>
    </>
  );
}
