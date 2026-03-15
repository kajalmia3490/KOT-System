import { useState, useRef, useEffect } from "react";
import "./LogoutButton.css";

export default function UserMenu({ user, logout }) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef();

    // click outside close
    useEffect(() => {
        const handler = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    return (
        <div className="user-menu" ref={menuRef}>
            <div className="avatar" onClick={() => setOpen(!open)}>
                {user?.name?.charAt(0).toUpperCase() || "👤"}
            </div>

            {open && (
                <div className="dropdown">
                    <button onClick={() => alert("Profile page coming soon")}>
                        My Profile
                    </button>
                    <button className="logout" onClick={logout}>
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
}
