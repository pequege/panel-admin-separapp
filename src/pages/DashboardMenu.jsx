import {
  LogoutOutlined,
  Settings,
  GroupsOutlined,
  CalendarTodayOutlined,
  StorefrontOutlined,
  DirectionsBikeOutlined,
  TextSnippetOutlined,
  DiscountOutlined,
  BarChartOutlined,
  PersonOutlined,
} from "@mui/icons-material";
import { Box } from "@mui/material"

export const DashboardMenu = ({ handleLogout, colors, activeSection, onSectionChange }) => {
  const menuItems = [
    { icon: <BarChartOutlined />, id: "dashboard", label: "Dashboard" },
    { icon: <PersonOutlined />, id: "usuarios", label: "Usuarios" },
    { icon: <GroupsOutlined />, id: "grupos", label: "Grupos" },
    { icon: <CalendarTodayOutlined />, id: "eventos", label: "Eventos" },
    { icon: <StorefrontOutlined />, id: "negocios", label: "Negocios" },
    { icon: <DiscountOutlined />, id: "beneficios", label: "Beneficios" },
    { icon: <DirectionsBikeOutlined />, id: "solicitud-residuos", label: "Solicitud de Residuos" },
    { icon: <TextSnippetOutlined />, id: "material-educativo", label: "Material Educativo" },
  ];

  return (
    <Box
    sx={{
      width: 80,
      bgcolor: colors.sidebarBg,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      py: 4,
      borderRight: "1px solid rgba(255, 255, 255, 0.05)",
      height: "100vh",
      position: "fixed",
      left: 0,
      top: 0,
      justifyContent: "space-between",
    }}
  >
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      {/* Iconos superiores */}
      {menuItems.map((item, index) => (
        <Box
          key={index}
          onClick={() => onSectionChange(item.id)}
          sx={{
            p: 1.5,
            borderRadius: 2,
            bgcolor: activeSection === item.id ? colors.activeSidebarBlock : "transparent",
            color: activeSection === item.id ? colors.activeAction : colors.sidebarIcons,
            "& svg": { fontSize: 24 },
            cursor: "pointer",
            transition: "all 0.3s ease",
            "&:hover": { bgcolor: colors.activeSidebarBlock },
          }}
          title={item.label}
        >
          {item.icon}
        </Box>
      ))}
    </Box>

    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      {/* Iconos inferiores */}
      <Box
        sx={{
          color: colors.sidebarIcons,
          cursor: "pointer",
          transition: "all 0.3s ease",
          "&:hover": { color: colors.textActive },
        }}
      >
        <Settings />
      </Box>
      <Box
        onClick={handleLogout}
        sx={{
          color: colors.deleteIcon,
          cursor: "pointer",
          transition: "all 0.3s ease",
          "&:hover": { color: "#ff6666" },
        }}
      >
        <LogoutOutlined />
      </Box>
    </Box>
  </Box>
  )
}
