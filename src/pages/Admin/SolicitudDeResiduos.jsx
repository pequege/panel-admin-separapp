import { Box, Paper, Typography } from '@mui/material'

export const SolicitudDeResiduos = ({ colors }) => {
  return (
    <Box>
      <Typography variant="h4" sx={{ color: colors.textActive, fontWeight: 700, mb: 4 }}>
        Solicitud de Residuos
      </Typography>
      <Paper sx={{ bgcolor: colors.tableCard, borderRadius: 3, p: 3 }}>
        <Typography sx={{ color: colors.textPrimary }}>
          Sección de gestión de solicitudes de residuos
        </Typography>
      </Paper>
    </Box>
  )
}
