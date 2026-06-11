import {
  Box,
  Container,
  Typography,
  Button,
  Avatar,
  Grid,
  Stack,
} from "@mui/material";
import { signOut } from "firebase/auth";
import { auth } from "../../config/firebase";
import { Logout as LogoutIcon } from "@mui/icons-material";
import HomeIcon from "@mui/icons-material/Home";
import BookIcon from "@mui/icons-material/Book";
import EventIcon from "@mui/icons-material/Event";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import GridViewIcon from "@mui/icons-material/GridView";
import RecyclingRoundedIcon from "@mui/icons-material/RecyclingRounded";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import BookOutlinedIcon from "@mui/icons-material/BookOutlined";
import { MenuVecino } from "./MenuVecino";

const colors = {
  pageBg: "#0a3d26",
  heroBg: "#0fb364",
  heroDark: "#0a7e47",
  cardBg: "#102922",
  sectionBg: "#0f3724",
  textLight: "#f4f7f3",
  textMuted: "#b8d9c0",
  accent: "#00e47d",
  softWhite: "rgba(255,255,255,0.92)",
};

export const HomeVecino = ({ user, onLogout }) => {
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

  const displayName = user?.displayName || user?.email || "Vecino";
  const firstName = displayName.split("@")[0];
  const points = 999;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: colors.pageBg, pb: { xs: 14, md: 6 } }}>
      <Container maxWidth="lg">
        <Box
          sx={{
            bgcolor: colors.heroBg,
            borderRadius: "0 0 40px 40px",
            p: { xs: 3, md: 4 },
            mt: { xs: 2, md: 4 },
            mb: 4,
            position: "relative",
            overflow: "hidden",
            boxShadow: "0 18px 60px rgba(0,0,0,0.22)",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Avatar
                sx={{ width: 64, height: 64, bgcolor: colors.heroDark, boxShadow: "0 8px 24px rgba(0,0,0,0.18)" }}
              >
                {firstName?.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography sx={{ color: colors.softWhite, fontSize: "1rem", mb: 0.5 }}>
                  ¡Hola,
                </Typography>
                <Typography sx={{ color: colors.softWhite, fontSize: "1.8rem", fontWeight: 700, lineHeight: 1.1 }}>
                  {firstName}
                </Typography>
                <Typography sx={{ color: colors.softWhite, opacity: 0.9, mt: 1 }}>
                  Bienvenido a tu espacio de vecino.
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                bgcolor: "rgba(255,255,255,0.14)",
                borderRadius: 4,
                px: 3,
                py: 2,
                display: "flex",
                alignItems: "center",
                gap: 2,
                minWidth: 180,
              }}
            >
              <RecyclingRoundedIcon sx={{ color: colors.accent, fontSize: 28 }} />
              <Box>
                <Typography sx={{ color: colors.softWhite, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 0.6 }}>
                  Puntos
                </Typography>
                <Typography sx={{ color: colors.softWhite, fontWeight: 700, fontSize: "1.8rem" }}>
                  {points}
                </Typography>
              </Box>
            </Box>
          </Box>

          <Box sx={{ mt: 4, display: "flex", gap: 2, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              sx={{
                bgcolor: colors.pageBg,
                color: colors.softWhite,
                textTransform: "none",
                borderRadius: 3,
                boxShadow: "0 10px 28px rgba(0,0,0,0.18)",
                px: 4,
                py: 1.5,
                fontWeight: 700,
                "&:hover": { bgcolor: colors.pageBg },
              }}
            >
              Mi perfil
            </Button>
            <Button
              variant="contained"
              sx={{
                bgcolor: "rgba(255,255,255,0.18)",
                color: colors.softWhite,
                textTransform: "none",
                borderRadius: 3,
                boxShadow: "none",
                px: 4,
                py: 1.5,
                fontWeight: 700,
                border: "1px solid rgba(255,255,255,0.14)",
                "&:hover": { bgcolor: "rgba(255,255,255,0.22)" },
              }}
            >
              Ver puntajes
            </Button>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Box
              sx={{
                position: "relative",
                borderRadius: 4,
                overflow: "hidden",
                minHeight: 220,
                background: "linear-gradient(180deg, rgba(25, 106, 70, 0.95) 0%, rgba(10, 55, 36, 0.98) 100%)",
                boxShadow: "0 18px 50px rgba(0,0,0,0.2)",
              }}
            >
              <Box sx={{ position: "absolute", top: 16, left: 16, color: colors.softWhite }}>
                <Typography sx={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: 1.2, mb: 1 }}>
                  Reserva
                </Typography>
                <Typography sx={{ fontSize: "1.5rem", fontWeight: 700 }}>
                  Aula Verde
                </Typography>
              </Box>
              <Box sx={{ position: "absolute", bottom: 16, left: 16, display: "flex", alignItems: "center", gap: 1, color: colors.accent }}>
                <CalendarTodayIcon />
                <Typography sx={{ fontWeight: 700 }}>Reservas</Typography>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <Box
              sx={{
                position: "relative",
                borderRadius: 4,
                overflow: "hidden",
                minHeight: 220,
                background: "linear-gradient(180deg, rgba(17, 64, 116, 0.95) 0%, rgba(7, 33, 63, 0.98) 100%)",
                boxShadow: "0 18px 50px rgba(0,0,0,0.2)",
              }}
            >
              <Box sx={{ position: "absolute", top: 16, left: 16, color: colors.softWhite }}>
                <Typography sx={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: 1.2, mb: 1 }}>
                  Actividad
                </Typography>
                <Typography sx={{ fontSize: "1.5rem", fontWeight: 700 }}>
                  Concurso Escuelas
                </Typography>
              </Box>
              <Box sx={{ position: "absolute", bottom: 16, left: 16, display: "flex", alignItems: "center", gap: 1, color: colors.accent }}>
                <EventIcon />
                <Typography sx={{ fontWeight: 700 }}>Eventos</Typography>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2, flexWrap: "wrap", gap: 2 }}>
              <Typography sx={{ color: colors.softWhite, fontSize: "1.2rem", fontWeight: 700 }}>
                Atajos
              </Typography>
              <Typography sx={{ color: colors.textMuted, fontSize: "0.95rem" }}>
                Accede rápido a lo más importante
              </Typography>
            </Box>
          </Grid>

          {[
            { label: "Contenido", icon: BookOutlinedIcon, color: "#ff4f7a" },
            { label: "Eventos", icon: EventIcon, color: "#8c59ff" },
            { label: "Canjeá", icon: LocalOfferIcon, color: "#22c5ff" },
            { label: "Más", icon: GridViewIcon, color: "#f7b500" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Grid item xs={6} sm={3} key={item.label}>
                <Box
                  sx={{
                    bgcolor: item.color,
                    borderRadius: 4,
                    p: 3,
                    minHeight: 130,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    color: "#fff",
                    boxShadow: "0 20px 50px rgba(0,0,0,0.18)",
                    cursor: "pointer",
                    transition: "transform 0.24s ease",
                    '&:hover': { transform: "translateY(-4px)" },
                  }}
                >
                  <Icon sx={{ fontSize: 32 }} />
                  <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", mt: 2 }}>
                    {item.label}
                  </Typography>
                </Box>
              </Grid>
            );
          })}

          <Grid item xs={12}>
            <Box sx={{ mt: 1, mb: 2, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
              <Typography sx={{ color: colors.softWhite, fontSize: "1.2rem", fontWeight: 700 }}>
                Te recomendamos
              </Typography>
              <Button
                variant="contained"
                sx={{
                  bgcolor: colors.accent,
                  color: colors.pageBg,
                  textTransform: "none",
                  borderRadius: 3,
                  px: 3,
                  py: 1.25,
                  fontWeight: 700,
                  '&:hover': { bgcolor: colors.accent },
                }}
              >
                Ver todo
              </Button>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box
              sx={{
                bgcolor: colors.softWhite,
                borderRadius: 4,
                p: 3,
                minHeight: 170,
                boxShadow: "0 20px 50px rgba(0,0,0,0.1)",
                display: "flex",
                gap: 2,
                alignItems: "center",
              }}
            >
              <Box sx={{ bgcolor: colors.pageBg, p: 2, borderRadius: 3, color: colors.softWhite, display: "flex", alignItems: "center", justifyContent: "center", minWidth: 72, minHeight: 72 }}>
                <HomeIcon sx={{ fontSize: 32 }} />
              </Box>
              <Box>
                <Typography sx={{ color: colors.pageBg, fontWeight: 700, fontSize: "1rem" }}>
                  Negocio Adherido
                </Typography>
                <Typography sx={{ color: colors.textMuted, mt: 1, fontSize: "0.95rem", lineHeight: 1.5 }}>
                  Pedí tu cupón para descuentos y beneficios en la comunidad.
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box
              sx={{
                bgcolor: colors.softWhite,
                borderRadius: 4,
                p: 3,
                minHeight: 170,
                boxShadow: "0 20px 50px rgba(0,0,0,0.1)",
                display: "flex",
                gap: 2,
                alignItems: "center",
              }}
            >
              <Box sx={{ bgcolor: colors.heroDark, p: 2, borderRadius: 3, color: colors.softWhite, display: "flex", alignItems: "center", justifyContent: "center", minWidth: 72, minHeight: 72 }}>
                <BookIcon sx={{ fontSize: 32 }} />
              </Box>
              <Box>
                <Typography sx={{ color: colors.pageBg, fontWeight: 700, fontSize: "1rem" }}>
                  Nuevo Contenido
                </Typography>
                <Typography sx={{ color: colors.textMuted, mt: 1, fontSize: "0.95rem", lineHeight: 1.5 }}>
                  Encontrá material educativo y guías para mejorar tu experiencia.
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>

      <MenuVecino colors={colors} />
    </Box>
  );
};
