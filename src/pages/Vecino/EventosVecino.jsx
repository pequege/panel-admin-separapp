import { useMemo, useState } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Avatar,
  Box,
  Button,
  Chip,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  CircularProgress,
} from "@mui/material";
import { ExpandMore, LocationOn, Search } from "@mui/icons-material";
import { useFirestoreCollection } from "../../helpers/firebaseHooks";
import { MenuVecino } from "./MenuVecino";

const colors = {
  heroDark: "#0a7e47",
  softWhite: "rgba(255,255,255,0.92)",
};

const TAB_OPTIONS = [
  { label: "Eventos", value: "evento-comun" },
  { label: "Puntos Verdes", value: "punto-verde" },
  { label: "Ecocanjes", value: "ecocanje" },
];

const DAYS_LABELS = ["L", "M", "X", "J", "V", "S", "D"];

const formatFecha = (fecha) => {
  if (!fecha) return "";
  const fechaObj = new Date(fecha);
  return fechaObj.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const EventosVecino = () => {
  const { data: eventos = [], loading, error } = useFirestoreCollection("eventos");
  const [searchTerm, setSearchTerm] = useState("");
  const [tabActivo, setTabActivo] = useState("evento-comun");

  const eventosFiltrados = useMemo(() => {
    return eventos
      .filter((evento) => evento.tipoEvento === tabActivo)
      .filter((evento) => {
        if (!searchTerm.trim()) return true;
        const term = searchTerm.toLowerCase();
        return [evento.titulo, evento.descripcion, evento.ubicacion]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(term));
      });
  }, [eventos, searchTerm, tabActivo]);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#0a3d26", pb: { xs: 18, md: 6 }, color: "#fff" }}>
      <Box
        sx={{
          px: { xs: 3, md: 4 },
          pt: { xs: 4, md: 6 },
          pb: 4,
          bgcolor: "#0a7e47",
          borderBottomLeftRadius: 32,
          borderBottomRightRadius: 32,
          boxShadow: "0 14px 40px rgba(0,0,0,0.2)",
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
          <Avatar sx={{ bgcolor: "#fff", width: 56, height: 56, color: "#0a7e47", fontWeight: 700 }}>
            A
          </Avatar>
          <Box sx={{ textAlign: "right" }}>
            <Typography sx={{ fontSize: 22, fontWeight: 700, color: "#fff" }}>999</Typography>
            <Typography sx={{ fontSize: 12, color: "rgba(255,255,255,0.9)" }}>Puntos verdes</Typography>
          </Box>
        </Stack>

        <TextField
          fullWidth
          placeholder="Buscar Eventos"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: "rgba(255,255,255,0.7)" }} />
              </InputAdornment>
            ),
          }}
          sx={{
            bgcolor: "rgba(255,255,255,0.12)",
            borderRadius: 4,
            input: { color: "#fff" },
            fieldset: { border: "none" },
            mb: 3,
          }}
        />

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          {TAB_OPTIONS.map((option) => (
            <Button
              key={option.value}
              onClick={() => setTabActivo(option.value)}
              variant={tabActivo === option.value ? "contained" : "outlined"}
              sx={{
                flex: 1,
                minWidth: 110,
                borderRadius: 999,
                textTransform: "none",
                fontWeight: 700,
                bgcolor: tabActivo === option.value ? "#fff" : "rgba(255,255,255,0.18)",
                color: tabActivo === option.value ? "#0a7e47" : "rgba(255,255,255,0.9)",
                border: "none",
                boxShadow: tabActivo === option.value ? "0 10px 20px rgba(0,0,0,0.15)" : "none",
                px: 2,
                py: 1.25,
              }}
            >
              {option.label}
            </Button>
          ))}
        </Box>
      </Box>

      <Box sx={{ px: { xs: 3, md: 4 }, mt: 3 }}>
        {error && (
          <Typography sx={{ color: "#ffbaba", mb: 3 }}>
            Error cargando eventos. Intenta recargar la página.
          </Typography>
        )}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
            <CircularProgress sx={{ color: "#fff" }} />
          </Box>
        ) : eventosFiltrados.length === 0 ? (
          <Typography sx={{ color: "rgba(255,255,255,0.9)", mt: 4 }}>
            No se encontraron eventos para esta selección.
          </Typography>
        ) : tabActivo === "evento-comun" ? (
          <Stack spacing={3}>
            {eventosFiltrados.map((evento) => (
              <Box
                key={evento.id}
                sx={{
                  position: "relative",
                  borderRadius: 4,
                  minHeight: 260,
                  overflow: "hidden",
                  backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.14), rgba(0,0,0,0.68)), url('https://images.unsplash.com/photo-1515169067865-5387ec356754?auto=format&fit=crop&w=1200&q=80')`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  boxShadow: "0 18px 40px rgba(0,0,0,0.25)",
                }}
              >
                <Box sx={{ position: "absolute", top: 16, right: 16 }}>
                  <Chip
                    label={`${evento.puntos || 0}`}
                    sx={{
                      bgcolor: "rgba(255,255,255,0.92)",
                      color: "#0a7e47",
                      fontWeight: 700,
                      px: 2,
                      py: 1,
                      borderRadius: 3,
                    }}
                    icon={<LocationOn sx={{ color: "#0a7e47" }} />}
                  />
                </Box>

                <Box sx={{ position: "absolute", bottom: 0, left: 0, right: 0, p: 3, color: "#fff" }}>
                  <Typography variant="h5" sx={{ fontWeight: 800, mb: 1, textShadow: "0 10px 20px rgba(0,0,0,0.35)" }}>
                    {evento.titulo}
                  </Typography>
                  <Typography sx={{ display: "flex", alignItems: "center", gap: 1, fontWeight: 600, mb: 1 }}>
                    <span>Ubicación</span>
                    <Box component="span" sx={{ color: "#8ce59d" }}>•</Box>
                    {evento.ubicacion}
                  </Typography>
                  <Typography sx={{ color: "rgba(255,255,255,0.9)", fontSize: 14 }}>
                    {evento.fechaInicio ? `${formatFecha(evento.fechaInicio)}, ${evento.horaInicio || ""}` : "Fecha por definir"}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Stack>
        ) : (
          <Stack spacing={2}>
            {eventosFiltrados.map((evento) => (
              <Accordion
                key={evento.id}
                disableGutters
                elevation={0}
                sx={{
                  bgcolor: "rgba(255,255,255,0.92)",
                  borderRadius: 3,
                  overflow: "hidden",
                  boxShadow: "0 18px 40px rgba(0,0,0,0.12)",
                  '& .MuiAccordionSummary-root': {
                    minHeight: 72,
                  },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMore sx={{ color: "#0a7e47" }} />}
                  sx={{ px: 2, py: 1.5 }}
                >
                  <Stack direction="row" alignItems="center" spacing={2} sx={{ width: "100%" }}>
                    <Avatar sx={{ bgcolor: "#0a7e47", width: 40, height: 40 }}>
                      <LocationOn />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 700, color: "#0f3f22" }}>
                        {evento.ubicacion}
                      </Typography>
                      <Typography sx={{ fontSize: 13, color: "rgba(15,63,34,0.75)" }}>
                        {evento.titulo}
                      </Typography>
                    </Box>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails sx={{ p: 3, pt: 0 }}>
                  <Stack spacing={2}>
                    {evento.tipoEvento === "punto-verde" ? (
                      <Stack direction="row" spacing={1} flexWrap="wrap">
                        {DAYS_LABELS.map((dia, index) => (
                          <Box
                            key={dia}
                            sx={{
                              width: 36,
                              height: 36,
                              borderRadius: "50%",
                              bgcolor: evento.diasSemana?.includes(["lunes","martes","miercoles","jueves","viernes","sabado","domingo"][index])
                                ? "#1f3f28"
                                : "rgba(15,63,34,0.15)",
                              color: evento.diasSemana?.includes(["lunes","martes","miercoles","jueves","viernes","sabado","domingo"][index])
                                ? "#fff"
                                : "rgba(15,63,34,0.5)",
                              display: "grid",
                              placeItems: "center",
                              fontWeight: 700,
                            }}
                          >
                            {dia}
                          </Box>
                        ))}
                      </Stack>
                    ) : (
                      <Typography sx={{ color: "rgba(15,63,34,0.8)", fontSize: 14 }}>
                        {evento.descripcion || "Ecocanje disponible."}
                      </Typography>
                    )}

                    {evento.tipoEvento === "punto-verde" && (
                      <Typography sx={{ display: "flex", alignItems: "center", gap: 1, color: "rgba(15,63,34,0.8)", fontWeight: 700 }}>
                        <Box component="span" sx={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 22, height: 22, borderRadius: "50%", bgcolor: "#0a7e47", color: "#fff", fontSize: 14 }}>
                          ⏰
                        </Box>
                        24 horas abierto
                      </Typography>
                    )}

                    <Button
                      fullWidth
                      variant="contained"
                      sx={{
                        bgcolor: "#0a7e47",
                        color: "#fff",
                        fontWeight: 700,
                        textTransform: "none",
                        borderRadius: 3,
                        py: 1.5,
                        '&:hover': { bgcolor: "#096436" },
                      }}
                    >
                      Ver en Mapa
                    </Button>
                  </Stack>
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        )}
      </Box>

      <MenuVecino colors={colors} />
    </Box>
  );
};
