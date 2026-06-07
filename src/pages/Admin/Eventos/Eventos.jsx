import { useState, useMemo } from "react";
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Alert,
  Tabs,
  Tab,
  Skeleton,
} from "@mui/material";
import EventIcon from "@mui/icons-material/Event";
import {
  DeleteOutlined,
  EditOutlined,
  FilterListOutlined,
  Search,
} from "@mui/icons-material";
import { useFirestoreCollection } from "../../../helpers/firebaseHooks";

export const Eventos = ({ colors, onSectionChange }) => {
  const {
    data: eventos,
    loading,
    error,
    remove,
  } = useFirestoreCollection("eventos");
  const [searchTerm, setSearchTerm] = useState("");
  const [tabActivo, setTabActivo] = useState("todos");

  // Filtrar eventos por tipo y búsqueda
  const eventosFiltrados = useMemo(() => {
    let filtrados = eventos;

    // Filtrar por tipo de evento
    if (tabActivo !== "todos") {
      filtrados = filtrados.filter((evento) => evento.tipoEvento === tabActivo);
    }

    // Filtrar por búsqueda
    if (searchTerm.trim()) {
      filtrados = filtrados.filter(
        (evento) =>
          evento.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          evento.descripcion
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          evento.ubicacion?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    return filtrados;
  }, [eventos, searchTerm, tabActivo]);

  // Manejar eliminación de evento
  const handleDelete = async (eventoId) => {
    if (confirm("¿Estás seguro de que deseas eliminar este evento?")) {
      try {
        await remove(eventoId);
      } catch (err) {
        console.error("Error al eliminar evento:", err);
      }
    }
  };

  // Manejar edición de evento
  const handleEdit = (evento) => {
    onSectionChange("editar-evento", evento);
  };

  return (
    <Box>
      <Typography
        variant="h4"
        sx={{ color: colors.textActive, fontWeight: 700, mb: 4 }}
      >
        Gestión de Eventos
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      {/* Controles de búsqueda y creación */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
          <Button
            variant="contained"
            onClick={() => onSectionChange("crear-evento")}
            sx={{
              bgcolor: colors.activeAction,
              color: colors.textActive,
              textTransform: "none",
              fontWeight: 700,
              px: 4,
              py: 1.5,
              borderRadius: 2,
              "&:hover": { bgcolor: "#00b54a" },
              display: "flex",
              gap: 1,
            }}
          >
            <EventIcon /> Crear Evento
          </Button>
          {/* Campo de búsqueda */}
          <TextField
            variant="outlined"
            size="small"
            placeholder="Buscar por título, descripción, ubicación..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: colors.textPrimary }} />
                </InputAdornment>
              ),
              sx: {
                color: colors.textPrimary,
                bgcolor: colors.textPrimary + "1a",
                borderRadius: 2,
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(255,255,255,0.05)",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(255,255,255,0.1)",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.activeAction,
                },
              },
            }}
            sx={{ width: 300 }}
          />
        </Box>
        <IconButton
          sx={{
            bgcolor: colors.textPrimary + "1a",
            color: colors.textPrimary,
            borderRadius: 2,
            p: 1.5,
            "&:hover": { bgcolor: colors.activeSidebarBlock },
          }}
        >
          <FilterListOutlined />
        </IconButton>
      </Box>

      {/* Tabs para filtrar por tipo de evento */}
      <Tabs
        value={tabActivo}
        onChange={(e, newValue) => setTabActivo(newValue)}
        sx={{
          mb: 3,
          "& .MuiTabs-indicator": {
            backgroundColor: colors.activeAction,
          },
          "& .MuiTab-root": {
            color: colors.textPrimary,
            textTransform: "none",
            fontWeight: 500,
            "&.Mui-selected": {
              color: colors.activeAction,
            },
          },
        }}
      >
        <Tab label="Todos" value="todos" />
        <Tab label="Evento Común" value="evento-comun" />
        <Tab label="Ecocanje" value="ecocanje" />
        <Tab label="Punto Verde" value="punto-verde" />
      </Tabs>
      {/* Tabla de eventos */}
      <TableContainer
        component={Paper}
        sx={{
          bgcolor: colors.tableCard,
          borderRadius: 3,
          boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
        }}
      >
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow>
              {[
                "Título",
                "Descripción",
                "Ubicación",
                "Fecha de Inicio",
                "Hora de Inicio",
                "Duración",
                "Puntos",
                "Acciones",
              ].map((head, index) => (
                <TableCell
                  key={index}
                  sx={{
                    color: colors.textPrimary,
                    fontWeight: 600,
                    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                  }}
                >
                  {head}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                {[...Array(8)].map((_, index) => (
                  <TableCell key={index} sx={{ border: "none", py: 2 }}>
                    <Skeleton variant="text" />
                  </TableCell>
                ))}
              </TableRow>
            ) : eventosFiltrados.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  sx={{ textAlign: "center", py: 3, color: colors.textPrimary }}
                >
                  No hay eventos registrados
                </TableCell>
              </TableRow>
            ) : (
              eventosFiltrados.map((evento) => (
                <TableRow
                  key={evento.id}
                  onClick={() => handleEdit(evento)}
                  sx={{
                    "&:last-child td, &:last-child th": { border: 0 },
                    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    backgroundColor: "transparent",
                    "&:hover": {
                      backgroundColor: colors.tableCard + "50",
                    },
                  }}
                >
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    {evento.titulo || "-"}
                  </TableCell>
                  <TableCell
                    sx={{
                      color: colors.textPrimary,
                      border: "none",
                      maxWidth: 250,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {evento.descripcion || "-"}
                  </TableCell>
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    {evento.ubicacion || "-"}
                  </TableCell>
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    {evento.fechaInicio || "-"}
                  </TableCell>
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    {evento.horaInicio || "-"}
                  </TableCell>
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    {evento.duracion || "-"}
                  </TableCell>
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    <Box
                      sx={{
                        display: "inline-block",
                        bgcolor: colors.activeAction + "30",
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 1,
                      }}
                    >
                      {evento.puntos || "0"}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ border: "none" }}>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <IconButton
                        size="small"
                        sx={{ color: colors.deleteIcon }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(evento.id);
                        }}
                      >
                        <DeleteOutlined />
                      </IconButton>
                      <IconButton
                        size="small"
                        sx={{ color: colors.editIcon }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(evento);
                        }}
                      >
                        <EditOutlined />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
