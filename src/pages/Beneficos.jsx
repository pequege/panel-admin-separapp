import { Box, Paper, Typography } from "@mui/material";

export const Beneficios = ({ colors }) => {
  return (
    <Box>
      <Typography
        variant="h4"
        sx={{ color: colors.textActive, fontWeight: 700, mb: 4 }}
      >
        Beneficios
      </Typography>
      <Paper sx={{ bgcolor: colors.tableCard, borderRadius: 3, p: 3 }}>
        <Typography sx={{ color: colors.textPrimary }}>
          Sección de gestión de beneficios
        </Typography>
      </Paper>
    </Box>
  );
};
