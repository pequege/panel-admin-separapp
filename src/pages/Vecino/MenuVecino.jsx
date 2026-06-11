import { AppBar, Toolbar, IconButton } from "@mui/material"
import { Link, useLocation } from "react-router-dom";

import HomeIcon from "@mui/icons-material/Home";
import BookIcon from "@mui/icons-material/Book";
import EventIcon from "@mui/icons-material/Event";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import GridViewIcon from "@mui/icons-material/GridView";

export const MenuVecino = ({ colors }) => {
  const location = useLocation();

  const navItems = [
    { to: "/home", icon: <HomeIcon />, label: "Inicio" },
    { to: "/home/material-educativo", icon: <BookIcon />, label: "Material Educativo" },
    { to: "/home/eventos", icon: <EventIcon />, label: "Eventos" },
    { to: "/home/beneficios", icon: <LocalOfferIcon />, label: "Beneficios" },
    { to: "/home/otras-opciones", icon: <GridViewIcon />, label: "Otras Opciones" },
  ];

  return (
    <AppBar
      position="fixed"
      sx={{
        top: "auto",
        bottom: 0,
        display: { xs: "flex", md: "none" },
        bgcolor: colors.heroDark,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        boxShadow: "0 -10px 40px rgba(0,0,0,0.22)",
      }}
    >
      <Toolbar
        disableGutters
        sx={{
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
          width: "100%",
          px: 2,
          py: 1,
        }}
      >
        {navItems.map((item) => (
          <IconButton
            key={item.to}
            component={Link}
            to={item.to}
            sx={{
              color: colors.softWhite,
              transition: "background-color 0.2s ease",
              ...(location.pathname === item.to && {
                bgcolor: "rgba(255,255,255,0.16)",
              }),
            }}
            aria-label={item.label}
          >
            {item.icon}
          </IconButton>
        ))}
      </Toolbar>
    </AppBar>
  );
}
