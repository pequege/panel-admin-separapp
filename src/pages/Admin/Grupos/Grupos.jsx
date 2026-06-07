import { useState, useMemo } from "react";
import {
  DeleteOutlined,
  EditOutlined,
  FilterListOutlined,
} from "@mui/icons-material";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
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
} from "@mui/material";
import { useFirestoreCollection } from "../../../helpers/firebaseHooks";
import SearchIcon from "@mui/icons-material/Search";

export const Grupos = ({ colors, onSectionChange }) => {
  const { data: grupos, loading, error, remove } = useFirestoreCollection("grupos");
  const [searchTerm, setSearchTerm] = useState("");

  // Filtrar grupos por búsqueda
  const gruposFiltrados = useMemo(() => {
    if (!searchTerm.trim()) {
      return grupos;
    }
    return grupos.filter((grupo) =>
      grupo.nombre?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [grupos, searchTerm]);

  const handleCrearGrupo = () => {
    onSectionChange("crear-grupo");
  };

  const handleEdit = (grupo) => {
    onSectionChange("editar-grupo", grupo);
  };

  const handleDelete = async (grupoId) => {
    if (confirm("¿Estás seguro de que deseas eliminar este grupo?")) {
      try {
        await remove(grupoId);
      } catch (err) {
        console.error("Error al eliminar grupo:", err);
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES");
  };

  return (
    <Box>
      <Typography
        variant="h4"
        sx={{ color: colors.textActive, fontWeight: 700, mb: 4 }}
      >
        Grupos
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Sección de Controles */}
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
            onClick={handleCrearGrupo}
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
            <GroupAddIcon /> Crear Grupo
          </Button>
          <TextField
            variant="outlined"
            size="small"
            placeholder="Buscar"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: colors.textPrimary }} />
                  </InputAdornment>
                )
              },
            }}
            sx={{ background:"#fafafa", width: 300, borderRadius: 2 }}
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

      {loading ? (
        <Typography sx={{ color: colors.textPrimary, p: 3 }}>
          Cargando grupos...
        </Typography>
      ) : gruposFiltrados.length === 0 ? (
        <Box
          sx={{
            textAlign: "center",
            p: 6,
            bgcolor: colors.tableCard,
            borderRadius: 3,
          }}
        >
          <Typography sx={{ color: colors.textPrimary }}>
            No hay grupos disponibles
          </Typography>
        </Box>
      ) : (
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
                {["Nombre Grupo", "Inicio", "Fin", "Cantidad", "Acciones"].map(
                  (head, index) => (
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
                  ),
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {gruposFiltrados.map((grupo) => (
                <TableRow
                  key={grupo.id}
                  sx={{
                    "&:last-child td, &:last-child th": { border: 0 },
                    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                  }}
                >
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    {grupo.nombre}
                  </TableCell>
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    {formatDate(grupo.fechaInicio)}
                  </TableCell>
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    {formatDate(grupo.fechaFin)}
                  </TableCell>
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    {`${grupo.cantidadUsuarios || grupo.usuarios?.length || 0}/${grupo.capacidad}`}
                  </TableCell>
                  <TableCell sx={{ border: "none" }}>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(grupo.id)}
                        sx={{ color: colors.deleteIcon }}
                      >
                        <DeleteOutlined />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleEdit(grupo)}
                        sx={{ color: colors.editIcon }}
                      >
                        <EditOutlined />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};
