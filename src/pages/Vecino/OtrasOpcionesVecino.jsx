import { Box, Typography } from "@mui/material";
import { MenuVecino } from "./MenuVecino";

const colors = {
  heroDark: "#0a7e47",
  softWhite: "rgba(255,255,255,0.92)",
};

export const OtrasOpcionesVecino = () => {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#0a3d26", pb: { xs: 14, md: 6 }, color: "#fff", px: 3, py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Otras Opciones Vecino
      </Typography>
      <Typography>
        Explora otras opciones y herramientas disponibles para vecinos.
      </Typography>
      <MenuVecino colors={colors} />
    </Box>
  );
};
