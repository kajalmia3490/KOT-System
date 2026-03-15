import "./UserManagement.css";

export const UserManagement = ({
  users,
  username,
  setUsername,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  role,
  setRole,
  roles,
  createUser,
  changeRole,
  setUsers,
}) => {
  const changePermission = async (userId, field, value) => {
    const user = users.find((u) => u.id === userId);

    await fetch(`http://localhost:5000/api/kotUsers/${userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: user.role,
        canEdit: field === "canEdit" ? value : user.canEdit,
        canCancel: field === "canCancel" ? value : user.canCancel,
      }),
    });

    // local update for instant UI response
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, [field]: value } : u)),
    );
  };

  return (
    <>
      {/* Create User */}
      <div className="card modern-card">
        <div className="card-header">
          <h3>Create New User</h3>
          <p>Add a new system user with assigned role</p>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              placeholder="Username"
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="form-group password-group">
            <label>Password</label>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
            />
            <span onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "👁️" : "🙈"}
            </span>
          </div>

          <div className="form-group">
            <label>Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <button className="primary-btn" onClick={createUser}>
            Create User
          </button>
        </div>
      </div>

      {/* User List */}
      <div className="card modern-card">
        <div className="card-header">
          <h3>User List</h3>
          <p>Manage user roles and permissions</p>
        </div>

        <div className="table-wrapper">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Role</th>
                <th>Change-Role</th>
                <th>Allow-Edit</th>
                <th>Allow-Cancel</th>
              </tr>
            </thead>

            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="username-cell">{u.username}</td>

                  <td>
                    <span className={`role-badge ${u.role}`}>{u.role}</span>
                  </td>

                  <td>
                    <select
                      className="role-select"
                      value={u.role}
                      onChange={(e) => changeRole(u.id, e.target.value)}
                    >
                      {roles.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <select
                      value={u.canEdit ? "Yes" : "No"}
                      onChange={(e) =>
                        changePermission(
                          u.id,
                          "canEdit",
                          e.target.value === "Yes",
                        )
                      }
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </td>

                  <td>
                    <select
                      value={u.canCancel ? "Yes" : "No"}
                      onChange={(e) =>
                        changePermission(
                          u.id,
                          "canCancel",
                          e.target.value === "Yes",
                        )
                      }
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};
