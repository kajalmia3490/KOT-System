import { useState, useEffect } from "react";
import "./AdminDashboard.css";
import { useNavigate, Link } from "react-router-dom";
import { UserManagement } from "./UserManagement";
import UserMenu from "../LogoutButton";

export default function AdminDashboard({ currentRole }) {
  const [users, setUsers] = useState([]);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Waiter");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const roles = ["Admin", "Waiter", "Kitchen"];

  // =========================
  // FETCH USERS FROM DB
  // =========================
  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/kotUsers");
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error("Fetch Error:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // =========================
  // CREATE USER (Logic same)
  // =========================
  const createUser = async () => {
    if (!username || !password) {
      alert("Username and password required");
      return;
    }

    if (users.find((u) => u.username === username)) {
      alert("Username already exists");
      return;
    }

    try {
      await fetch("http://localhost:5000/api/kotUsers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
          role,
          canEdit: true,
          canCancel: true,
        }),
      });

      fetchUsers(); // refresh list

      setUsername("");
      setPassword("");
      setRole("Waiter");
      setShowPassword(false);
    } catch (err) {
      console.error("Create Error:", err);
    }
  };

  // =========================
  // CHANGE ROLE (Logic same)
  // =========================
  const changeRole = async (id, newRole) => {
    const user = users.find((u) => u.id === id);

    await fetch(`http://localhost:5000/api/kotUsers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: newRole,
        canEdit: user.canEdit,
        canCancel: user.canCancel,
      }),
    });

    fetchUsers();
  };

  const currentUser = JSON.parse(localStorage.getItem("user"));

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  return (
    <div className="admin-container">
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
          <label>{currentUser?.username}</label>
          <UserMenu user={currentUser} logout={logout} />
        </div>
      </header>

      <details className="switcher">
        <summary>Dashboard →</summary>
        <Link className="kitchen_dash" to="/kitchen">
          Kitchen
        </Link>
        <Link className="waiter_dash" to="/waiter">
          Waiter
        </Link>
      </details>

      <h4>User Management</h4>

      <UserManagement
        users={users}
        setUsers={setUsers}
        roles={roles}
        role={role}
        createUser={createUser}
        username={username}
        setUsername={setUsername}
        password={password}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        setPassword={setPassword}
        setRole={setRole}
        changeRole={changeRole}
      />
    </div>
  );
}
