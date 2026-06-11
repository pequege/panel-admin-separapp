import { Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "./config/firebase";
import { doc, getDoc } from "firebase/firestore";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import { HomePromotor } from "./pages/Promotor/HomePromotor";
import { HomeVecino } from "./pages/Vecino/HomeVecino";
import { MaterialEducativoVecino } from "./pages/Vecino/MaterialEducativoVecino/MaterialEducativoVecino";
import { EventosVecino } from "./pages/Vecino/EventosVecino";
import { BeneficiosVecino } from "./pages/Vecino/BeneficiosVecino";
import { OtrasOpcionesVecino } from "./pages/Vecino/OtrasOpcionesVecino";
import { HomeManzanero } from "./pages/Manzanero/HomeManzanero";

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
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Obtener el rol del usuario desde Firestore
        try {
          const userDoc = await getDoc(doc(db, "usuarios", currentUser.uid));
          const userData = userDoc.data();
          const role = userData?.rol || "vecino";
          
          setUser(currentUser);
          setUserRole(role);
          console.log("Usuario actual:", currentUser.email, "Rol:", role);
        } catch (error) {
          console.error("Error al obtener el rol del usuario:", error);
          setUser(currentUser);
          setUserRole("vecino"); // Por defecto "vecino"
        }
      } else {
        setUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const handleAuthSuccess = (authenticatedUser, role) => {
    setUser(authenticatedUser);
    setUserRole(role || "vecino");
  };

  const handleLogout = () => {
    setUser(null);
    setUserRole(null);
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
          {/* Rutas según el rol del usuario */}
          {userRole === "admin" && (
            <Route path="/dashboard/*" element={<Dashboard user={user} onLogout={handleLogout} />} />
          )}
          
          {userRole === "promotor" && (
            <Route path="/home" element={<HomePromotor user={user} onLogout={handleLogout} />} />
          )}
          
          {userRole === "vecino" && (
            <>
              <Route path="/home" element={<HomeVecino user={user} onLogout={handleLogout} />} />
              <Route path="/home/material-educativo" element={<MaterialEducativoVecino />} />
              <Route path="/home/eventos" element={<EventosVecino />} />
              <Route path="/home/beneficios" element={<BeneficiosVecino />} />
              <Route path="/home/otras-opciones" element={<OtrasOpcionesVecino />} />
            </>
          )}
          
          {userRole === "manzanero" && (
            <Route path="/home" element={<HomeManzanero user={user} onLogout={handleLogout} />} />
          )}
          
          {/* Redirecciones según el rol */}
          <Route 
            path="/" 
            element={
              userRole === "admin" 
                ? <Navigate to="/dashboard" replace /> 
                : <Navigate to="/home" replace />
            } 
          />
          <Route 
            path="*" 
            element={
              userRole === "admin" 
                ? <Navigate to="/dashboard" replace /> 
                : <Navigate to="/home" replace />
            } 
          />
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
