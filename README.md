# 🍽️ Kitchen Order Token (KOT) System

### Restaurant Order Management & Kitchen Workflow Platform

The **Kitchen Order Token (KOT) System** is a web-based restaurant order management solution designed to streamline communication between **waiters, kitchen staff, and administrators**.

This system helps restaurants manage **table orders, kitchen preparation, user roles, and billing flow** efficiently in real time.

The application is built using **React.js** and interacts with backend APIs to manage menu items, orders, and user accounts.

---

# 🎯 System Purpose

The KOT system solves several operational challenges in restaurants:

* Prevents order confusion between **waiter and kitchen**
* Tracks order status in real time
* Manages restaurant staff roles
* Improves service speed
* Reduces manual mistakes
* Simplifies billing workflow

---

# 👥 User Roles

The system supports **role-based access control**.

| Role        | Description                                |
| ----------- | ------------------------------------------ |
| **Admin**   | Manages system users and roles             |
| **Waiter**  | Takes orders and sends them to the kitchen |
| **Kitchen** | Prepares food and updates order status     |

Each role has different permissions and dashboard views.

---

# 🧩 System Modules

## 1️⃣ Admin Dashboard

The **Admin Dashboard** is responsible for **user management**.

### Features

* Create new users
* Assign roles (Admin / Waiter / Kitchen)
* Change user roles
* Manage permissions
* View active users

### Example User Structure

```javascript
{
  id: 1,
  username: "john",
  password: "******",
  role: "Waiter",
  canEdit: true,
  canCancel: true
}
```

### Permissions

| Permission  | Description                      |
| ----------- | -------------------------------- |
| `canEdit`   | Allows modifying existing orders |
| `canCancel` | Allows cancelling orders         |

---

# 2️⃣ Waiter Dashboard

The **Waiter Dashboard** is used by service staff to manage table orders.

### Core Functions

* Select table number
* Search menu items
* Add items to order
* Modify order quantity
* Remove items from order
* Send order to kitchen (KOT)
* Send completed order to cash counter

### Menu Features

* Search menu items
* Filter by outlet
* Grid/List view
* Live quantity tracking

### Menu Data Example

```javascript
{
  id: 101,
  name: "Chicken Burger",
  price: 350,
  pos: "Restaurant"
}
```

### Order Structure

```javascript
{
  id: 17283922,
  table: 5,
  items: [
    {
      id: 101,
      name: "Chicken Burger",
      price: 350,
      qty: 2
    }
  ],
  status: "Pending"
}
```

---

# 3️⃣ Kitchen Dashboard

The **Kitchen Dashboard** allows kitchen staff to monitor and manage food preparation.

### Kitchen Functions

* View incoming KOT orders
* Update order preparation status
* Mark items as ready
* Cancel orders (if permitted)
* Modify orders (if permitted)

### Order Status Workflow

| Status          | Meaning                        |
| --------------- | ------------------------------ |
| **Pending**     | Order received but not started |
| **In-Progress** | Food preparation started       |
| **Mark Ready**  | Food is ready                  |
| **Served**      | Order delivered to table       |

Kitchen staff update these statuses to keep the waiter informed.

---

# 🔄 Order Workflow

The KOT system follows this workflow:

```
Waiter Takes Order
        ↓
Items Added to Table
        ↓
KOT Order Sent to Kitchen
        ↓
Kitchen Prepares Food
        ↓
Kitchen Marks Order Ready
        ↓
Waiter Serves Order
        ↓
Order Sent to Cash Counter
        ↓
Billing & Payment
```

---

# 📡 API Communication

The frontend communicates with backend APIs.

### Fetch Menu

```
GET /api/menu
```

Returns menu items used in the waiter dashboard.

---

### Place KOT Order

```
POST /api/kotOrder
```

Example request:

```json
{
  "table": 5,
  "items": [
    {
      "id": 101,
      "name": "Chicken Burger",
      "price": 350,
      "qty": 2
    }
  ],
  "waiter": "John"
}
```

---

### User Management API

```
GET /api/kotUsers
POST /api/kotUsers
PUT /api/kotUsers/:id
```

Used by the **Admin Dashboard**.

---

# 🔔 Notification System

The system includes a **notification context** to inform users about system actions.

Examples:

* Order placed
* Order status updated
* Order cancelled
* Order sent to cash

Example notification:

```
Order #105 status changed to In-Progress
```

---

# 🪑 Table Management

Each order is associated with a **table number**.

Features:

* Track table occupancy
* Select table before placing order
* Prevent editing locked orders
* Allow split orders when required

---

# 🔒 Order Locking Mechanism

To maintain data integrity:

* Items already **served** become locked
* Waiters cannot modify locked items
* Only new items can be added

Example item flags:

```javascript
{
  sent: true,
  done: false,
  locked: true
}
```

---

# 💰 Billing Flow

Once the order is served:

1. Waiter sends order to **cash counter**
2. Billing system generates invoice
3. Customer payment is processed

---

# 🖥 UI Features

### Search System

Animated search placeholder for menu items.

Example:

```
Search Menu...
Search Pizza...
Search Burger...
Search Drinks...
```

### Menu View Modes

| Mode | Description            |
| ---- | ---------------------- |
| Grid | Card style menu layout |
| List | Compact menu list      |

### Refresh System

The refresh button resets:

* Table number
* Menu search
* Selected outlet
* Current order state

---

# 🛠 Technology Stack

Frontend:

* **React.js**
* **React Router**
* **React Context API**
* **React Icons**
* **CSS**

Backend (expected):

* **Node.js**
* **Express.js**
* **REST APIs**
* **Database (SQL / NoSQL)**

---

# 📂 Project Architecture

```
src
│
├── dashboards
│   ├── AdminDashboard
│   ├── WaiterDashboard
│   └── KitchenDashboard
│
├── components
│   ├── OrderCard
│   ├── ConfirmModal
│   └── LogoutButton
│
├── context
│   ├── OrderContext
│   └── NotificationContext
│
├── styles
│   ├── AdminDashboard.css
│   ├── KitchenDashboard.css
│   └── WaiterDashboard.css
```

---

# 🚀 Benefits of the KOT System

✔ Faster kitchen communication
✔ Reduced order mistakes
✔ Organized restaurant workflow
✔ Real-time order tracking
✔ Better staff coordination
✔ Scalable restaurant POS foundation

---

# 🔮 Future Improvements

Possible enhancements:

* Real-time updates using **WebSockets**
* Kitchen display system (KDS)
* Mobile waiter app
* Inventory tracking
* Payment gateway integration
* Sales analytics dashboard
* Multi-branch restaurant support

---

# 📄 License

This project is designed as a **restaurant KOT and POS system prototype** and can be extended for commercial restaurant software solutions.
