import { Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./config/firebase";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";

// Definición de colores
const colors = {
  bg: "#1e1e3f",
  sidebarBg: "#1e1e3f",
  activeSidebarBlock: "#2d2d59",
  tableCard: "#2d2d59",
  activeAction: "#00c853",
  textPrimary: "#adb5bd",
  textActive: "#ffffff",
  deleteIcon: "#e74c3c",
  editIcon: "#f1c40f",
  sidebarIcons: "#adb5bd",
};

function AppRoutes() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      console.log("Usuario actual:", currentUser);
    });

    return unsubscribe;
  }, []);

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          fontSize: "20px",
          color: "#2e7d32",
        }}
      >
        Cargando...
      </div>
    );
  }

  return (
    <Routes>
      {user ? (
        <>
          <Route path="/dashboard/*" element={<Dashboard user={user} onLogout={handleLogout} />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </>
      ) : (
        <>
          <Route path="/auth" element={<Auth onAuthSuccess={handleAuthSuccess} />} />
          <Route path="/" element={<Navigate to="/auth" replace />} />
          <Route path="*" element={<Navigate to="/auth" replace />} />
        </>
      )}
    </Routes>
  );
}

export default AppRoutes;
