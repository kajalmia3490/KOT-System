import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import RestImg from "../images/rest-logo.png";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Username and password required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Fetch all users from backend
      const res = await fetch("http://localhost:5000/api/kotUsers");
      if (!res.ok) {
        setError("Failed to fetch users from server");
        return;
      }

      const users = await res.json();

      // Find matching user
      const user = users.find(
        (u) =>
          u.username.toLowerCase() === username.toLowerCase() &&
          u.password === password,
        (window.location.pathname = `/${username.toLowerCase()}`),
      );

      if (!user) {
        setError("Invalid username or password");
        return;
      }

      // Save user info in localStorage
      localStorage.setItem(
        "user",
        JSON.stringify({
          id: user.id,
          username: user.username,
          role: user.role,
          canEdit: user.canEdit,
          canCancel: user.canCancel,
        }),
      );

      // Redirect to role-based dashboard
      navigate(`/${user.role.toLowerCase()}`);
    } catch (err) {
      console.error(err);
      setError("Server error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-box">
        <img src={RestImg} alt="restaurant logo" style={{ width: "80px" }} />
        <h1 className="login-title">
          Restaurant KOT <br />
          <span>Login</span>
        </h1>

        {error && <div className="error">{error}</div>}

        <div className="input-group">
          <label>Username</label>
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div className="input-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button className="login-btn" onClick={handleLogin} disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </div>
    </div>
  );
}
