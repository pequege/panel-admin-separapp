import { Box, Typography, Card, CardContent, Chip, Grid, Stack } from "@mui/material";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import OndemandVideoIcon from "@mui/icons-material/OndemandVideo";

const getYouTubeThumbnail = (url) => {
  if (!url) return null;
  const regex = /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([\w-]{11})/;
  const match = url.match(regex);
  const videoId = match?.[1];
  return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;
};

export const MaterialEducativoVecinoCard = ({ material, tipoTexto, isVideo, colors }) => {
  const thumbnailUrl = isVideo ? getYouTubeThumbnail(material.url) : null;

  return (
    <Grid item xs={12} sm={12} key={material.id || material.url || material.titulo}>
      <Card sx={{ bgcolor: colors.sectionBg, borderRadius: 3, overflow: "hidden" }}>
        <Box
          sx={{
            position: "relative",
            minHeight: 160,
            bgcolor: "rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {thumbnailUrl ? (
            <Box
              component="img"
              src={thumbnailUrl}
              alt={material.titulo || "Miniatura de video"}
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : isVideo ? (
            <OndemandVideoIcon sx={{ fontSize: 48, color: colors.accent }} />
          ) : (
            <LibraryBooksIcon sx={{ fontSize: 48, color: colors.accent }} />
          )}
        </Box>
        <CardContent sx={{ px: 3, py: 2.5 }}>
          <Stack spacing={1}>
            <Typography
              sx={{
                color: colors.softWhite,
                fontSize: "1rem",
                fontWeight: 700,
              }}
            >
              {material.titulo || "Sin título"}
            </Typography>
            <Typography
              sx={{
                color: colors.textMuted,
                fontSize: "0.95rem",
                lineHeight: 1.6,
              }}
            >
              {material.descripcion || "Sin descripción disponible."}
            </Typography>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ pt: 1 }}
            >
              <Chip
                label={tipoTexto}
                size="small"
                sx={{
                  bgcolor: "rgba(255,255,255,0.12)",
                  color: colors.softWhite,
                  fontWeight: 700,
                }}
              />
              <Typography sx={{ color: colors.accent, fontWeight: 700 }}>
                {material.puntos ? `${material.puntos} pts` : "-"}
              </Typography>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Grid>
  );
};
