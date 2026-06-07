import { useState } from "react";
import {
  Box,
  Typography,
  Button,
  Container,
  Avatar,
  Paper,
} from "@mui/material";
import { signOut } from "firebase/auth";
import { auth } from "../../config/firebase";
import { DashboardMenu } from "./DashboardMenu";
import { Usuarios } from "./Usuarios/Usuarios";
import { CrearUsuario } from "./Usuarios/CrearUsuario";
import { Usuario } from "./Usuarios/Usuario";
import { Eventos } from "./Eventos/Eventos";
import { Negocios } from "./Negocios/Negocios";
import { SolicitudDeResiduos } from "./SolicitudDeResiduos";
import { MaterialesEducativos } from "./MaterialEducativo/MaterialesEducativos";
import { Beneficios } from "./Beneficos";
import { Grupos } from "./Grupos/Grupos";
import { Grupo } from "./Grupos/Grupo";
import { CrearNegocio } from "./Negocios/CrearNegocio";
import { CrearEvento } from "./Eventos/CrearEvento";
import { Evento } from "./Eventos/Evento";
import { CrearMaterialEducativo } from "./MaterialEducativo/CrearMaterialEducativo";
import { MaterialEducativo } from "./MaterialEducativo/MaterialEducativo";
import { Negocio } from "./Negocios/Negocio";

// Definición de colores del prototipo
const colors = {
  bg: "#1e1e3f", // Fondo principal
  sidebarBg: "#1e1e3f", // Fondo sidebar
  activeSidebarBlock: "#2d2d59", // Bloque de icono activo
  tableCard: "#2d2d59", // Fondo de tabla y tarjetas
  activeAction: "#00c853", // Verde para crear grupo
  textPrimary: "#adb5bd", // Gris claro para texto principal
  textActive: "#ffffff", // Blanco para texto activo
  deleteIcon: "#e74c3c", // Rojo para icono de borrar
  editIcon: "#f1c40f", // Amarillo/Naranja para icono de editar
  sidebarIcons: "#adb5bd", // Gris para iconos del sidebar
};

// Componentes para cada sección
const DashboardView = ({ user }) => (
  <Box>
    <Typography
      variant="h4"
      sx={{ color: colors.textActive, fontWeight: 700, mb: 4 }}
    >
      Dashboard
    </Typography>
    <Paper sx={{ bgcolor: colors.tableCard, borderRadius: 3, p: 3 }}>
      <Typography sx={{ color: colors.textPrimary }}>
        Bienvenido, {user?.email}. Aquí se mostrarán las estadísticas generales.
      </Typography>
    </Paper>
  </Box>
);

export default function Dashboard({ user, onLogout }) {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [selectedUsuario, setSelectedUsuario] = useState(null);
  const [selectedEvento, setSelectedEvento] = useState(null);
  const [selectedGrupo, setSelectedGrupo] = useState(null);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [selectedNegocio, setSelectedNegocio] = useState(null)

  const handleSectionChange = (section, data = null) => {
    setActiveSection(section);
    if (section === "editar-usuario" && data) {
      setSelectedUsuario(data);
    } else if (section === "editar-evento" && data) {
      setSelectedEvento(data);
    } else if (section === "editar-grupo" && data) {
      setSelectedGrupo(data);
    } else if (section === "editar-material" && data) {
      setSelectedMaterial(data);
    } else if (section === "editar-negocio" && data) {
      setSelectedNegocio(data);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      if (onLogout) {
        onLogout();
      }
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <DashboardView user={user} />;
      case "usuarios":
        return (
          <Usuarios colors={colors} onSectionChange={handleSectionChange} />
        );
      case "crear-usuario":
        return (
          <CrearUsuario
            colors={colors}
            onBack={() => handleSectionChange("usuarios")}
          />
        );
      case "editar-usuario":
        return (
          <Usuario
            colors={colors}
            usuario={selectedUsuario}
            onBack={() => handleSectionChange("usuarios")}
          />
        );
        case "grupos":
          return <Grupos colors={colors} onSectionChange={handleSectionChange} />;
          case "crear-grupo":
            return (
              <Grupo
              colors={colors}
              onBack={() => handleSectionChange("grupos")}
              />
            );
            case "editar-grupo":
              return (
                <Grupo
            colors={colors}
            grupo={selectedGrupo}
            onBack={() => handleSectionChange("grupos")}
          />
        );
      case "eventos":
        return <Eventos colors={colors} onSectionChange={handleSectionChange} />;
      case "crear-evento":
        return (
          <CrearEvento
            colors={colors}
            onBack={() => handleSectionChange("eventos")}
          />
        );
      case "editar-evento":
        return (
          <Evento
            colors={colors}
            evento={selectedEvento}
            onBack={() => handleSectionChange("eventos")}
          />
        );
      case "negocios":
        return <Negocios colors={colors} onSectionChange={handleSectionChange} />;
      case "crear-negocio":
        return (
          <CrearNegocio
            colors={colors}
            onBack={() => handleSectionChange("negocios")}
          />
        );
      case "editar-negocio":
        return (
          <Negocio
            colors={colors}
            negocio={selectedNegocio}
            onBack={() => handleSectionChange("negocios")}
          />
        );
      case "solicitud-residuos":
        return <SolicitudDeResiduos colors={colors} />;
      case "material-educativo":
        return <MaterialesEducativos colors={colors} onSectionChange={handleSectionChange} />;
      case "crear-material":
        return <CrearMaterialEducativo colors={colors} onBack={() => handleSectionChange("material-educativo")} />;
      case "editar-material":
        return (
          <MaterialEducativo
            colors={colors}
            material={selectedMaterial}
            onBack={() => handleSectionChange("material-educativo")}
          />
        );
      case "beneficios":
        return <Beneficios colors={colors} />;
      default:
        return <DashboardView user={user} />;
    }
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: colors.bg }}>
      <DashboardMenu
        handleLogout={handleLogout}
        colors={colors}
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
      />
      {/* Área de Contenido Principal */}
      <Box sx={{ flexGrow: 1, ml: "80px", p: 6 }}>
        <Container maxWidth="xl">
          {/* Header Superior con Perfil de Usuario */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 6,
            }}
          >
            <Box sx={{ flex: 1 }} />
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                bgcolor: colors.tableCard,
                p: 1,
                borderRadius: 3,
                boxShadow: 2,
              }}
            >
              <Avatar
                sx={{
                  bgcolor: colors.activeSidebarBlock,
                  width: 40,
                  height: 40,
                  fontSize: 18,
                }}
              >
                {user?.email?.charAt(0).toUpperCase()}
              </Avatar>
              <Typography variant="body2" sx={{ color: colors.textPrimary }}>
                {user?.email}
              </Typography>
              <Button
                variant="outlined"
                onClick={handleLogout}
                sx={{
                  color: colors.textPrimary,
                  borderColor: colors.textPrimary,
                  textTransform: "none",
                  fontWeight: 600,
                  "&:hover": {
                    borderColor: colors.textActive,
                    color: colors.textActive,
                  },
                }}
              >
                Salir
              </Button>
            </Box>
          </Box>
          {/* Contenido Dinámico */}
          {renderContent()}
        </Container>
      </Box>
    </Box>
  );
}
