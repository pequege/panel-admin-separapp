import { Box, Typography, Grid, CircularProgress } from "@mui/material";
import { useFirestoreCollection } from "../../../helpers/firebaseHooks";
import { MenuVecino } from "../MenuVecino";
import { MaterialEducativoVecinoCard } from "./MaterialEducativoVecinoCard";

const colors = {
  heroDark: "#0a7e47",
  softWhite: "rgba(255,255,255,0.92)",
  pageBg: "#0a3d26",
  cardBg: "rgba(255,255,255,0.08)",
  sectionBg: "rgba(255,255,255,0.05)",
  textMuted: "rgba(255,255,255,0.72)",
  accent: "#00e47d",
};

const formatTipo = (tipo) => {
  const normalized = String(tipo || "").trim().toLowerCase();
  if (normalized === "video" || normalized === "youtube") return "Video";
  if (normalized === "lectura" || normalized === "pdf" || normalized === "articulo") return "Lectura";
  if (normalized) return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  return "Desconocido";
};

export const MaterialEducativoVecino = () => {
  const { data: materiales = [], loading, error } = useFirestoreCollection("materialesEducativos");

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: colors.pageBg, pb: { xs: 14, md: 6 }, px: 2, pt: 3 }}>
      <Box sx={{ mb: 3, px: { xs: 1, md: 0 } }}>
        <Typography variant="h5" component="h1" sx={{ color: colors.softWhite, fontWeight: 700, mb: 1 }}>
          Material Educativo
        </Typography>
        <Typography sx={{ color: colors.textMuted, mb: 2 }}>
          Explora contenidos para aprender, ver videos o leer material educativo.
        </Typography>
      </Box>

      <Box sx={{ display: "grid", gap: 2 }}>
        {loading && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress sx={{ color: colors.accent }} />
          </Box>
        )}

        {error && (
          <Typography sx={{ color: "#ffb74d", textAlign: "center" }}>
            Error cargando material educativo: {error}
          </Typography>
        )}

        {!loading && !error && materiales.length === 0 && (
          <Typography sx={{ color: colors.textMuted, textAlign: "center", py: 8 }}>
            No hay material educativo disponible por el momento.
          </Typography>
        )}

        <Grid container spacing={2}>
          {materiales.map((material) => {
            const tipoTexto = formatTipo(material.tipo);
            const isVideo = tipoTexto.toLowerCase() === "video";
            return (
              <MaterialEducativoVecinoCard material={material} tipoTexto={tipoTexto} isVideo={isVideo} colors={colors} />
            );
          })}
        </Grid>
      </Box>

      <MenuVecino colors={colors} />
    </Box>
  );
};
