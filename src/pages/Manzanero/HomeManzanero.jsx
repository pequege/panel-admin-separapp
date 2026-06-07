import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Avatar,
  Grid,
} from "@mui/material";
import { signOut } from "firebase/auth";
import { auth } from "../../config/firebase";
import { Logout as LogoutIcon } from "@mui/icons-material";

const colors = {
  bg: "#1e1e3f",
  cardBg: "#2d2d59",
  textPrimary: "#adb5bd",
  textActive: "#ffffff",
  activeAction: "#00c853",
};

export const HomeManzanero = ({ user, onLogout }) => {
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

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: colors.bg }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            py: 4,
            borderBottom: `1px solid rgba(255, 255, 255, 0.1)`,
          }}
        >
          <Typography
            variant="h4"
            sx={{ color: colors.textActive, fontWeight: 700 }}
          >
            Portal Manzanero
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Avatar
              sx={{
                bgcolor: colors.activeAction,
                width: 40,
                height: 40,
              }}
            >
              {user?.email?.charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Typography sx={{ color: colors.textActive, fontWeight: 600 }}>
                {user?.email}
              </Typography>
              <Typography sx={{ color: colors.textPrimary, fontSize: "0.85rem" }}>
                Manzanero
              </Typography>
            </Box>
            <Button
              variant="contained"
              color="error"
              startIcon={<LogoutIcon />}
              onClick={handleLogout}
              sx={{ ml: 2 }}
            >
              Salir
            </Button>
          </Box>
        </Box>

        {/* Contenido Principal */}
        <Grid container spacing={3} sx={{ py: 6 }}>
          <Grid item xs={12}>
            <Paper sx={{ bgcolor: colors.cardBg, p: 4, borderRadius: 3 }}>
              <Typography
                variant="h5"
                sx={{ color: colors.textActive, fontWeight: 700, mb: 2 }}
              >
                Bienvenido, Manzanero
              </Typography>
              <Typography sx={{ color: colors.textPrimary, lineHeight: 1.8 }}>
                Este es tu portal de manzanero. Aquí podrás gestionar y
                monitorear tu zona de manzana.
              </Typography>
            </Paper>
          </Grid>

          {/* Secciones de funcionalidad (placeholder para futuras features) */}
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                bgcolor: colors.cardBg,
                p: 3,
                borderRadius: 3,
                textAlign: "center",
                cursor: "pointer",
                transition: "all 0.3s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: `0 8px 24px rgba(0, 200, 83, 0.2)`,
                },
              }}
            >
              <Typography
                sx={{ color: colors.activeAction, fontWeight: 700, fontSize: "2rem", mb: 1 }}
              >
                🗺️
              </Typography>
              <Typography
                sx={{ color: colors.textActive, fontWeight: 700, mb: 1 }}
              >
                Mi Manzana
              </Typography>
              <Typography sx={{ color: colors.textPrimary, fontSize: "0.9rem" }}>
                Ver detalles
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                bgcolor: colors.cardBg,
                p: 3,
                borderRadius: 3,
                textAlign: "center",
                cursor: "pointer",
                transition: "all 0.3s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: `0 8px 24px rgba(0, 200, 83, 0.2)`,
                },
              }}
            >
              <Typography
                sx={{ color: colors.activeAction, fontWeight: 700, fontSize: "2rem", mb: 1 }}
              >
                👥
              </Typography>
              <Typography
                sx={{ color: colors.textActive, fontWeight: 700, mb: 1 }}
              >
                Vecinos
              </Typography>
              <Typography sx={{ color: colors.textPrimary, fontSize: "0.9rem" }}>
                Ver comunidad
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                bgcolor: colors.cardBg,
                p: 3,
                borderRadius: 3,
                textAlign: "center",
                cursor: "pointer",
                transition: "all 0.3s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: `0 8px 24px rgba(0, 200, 83, 0.2)`,
                },
              }}
            >
              <Typography
                sx={{ color: colors.activeAction, fontWeight: 700, fontSize: "2rem", mb: 1 }}
              >
                📋
              </Typography>
              <Typography
                sx={{ color: colors.textActive, fontWeight: 700, mb: 1 }}
              >
                Solicitudes
              </Typography>
              <Typography sx={{ color: colors.textPrimary, fontSize: "0.9rem" }}>
                Ver solicitudes
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                bgcolor: colors.cardBg,
                p: 3,
                borderRadius: 3,
                textAlign: "center",
                cursor: "pointer",
                transition: "all 0.3s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: `0 8px 24px rgba(0, 200, 83, 0.2)`,
                },
              }}
            >
              <Typography
                sx={{ color: colors.activeAction, fontWeight: 700, fontSize: "2rem", mb: 1 }}
              >
                📊
              </Typography>
              <Typography
                sx={{ color: colors.textActive, fontWeight: 700, mb: 1 }}
              >
                Reportes
              </Typography>
              <Typography sx={{ color: colors.textPrimary, fontSize: "0.9rem" }}>
                Ver reportes
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};
