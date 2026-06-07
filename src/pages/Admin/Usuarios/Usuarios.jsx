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
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import {
  DeleteOutlined,
  EditOutlined,
  FilterListOutlined,
} from "@mui/icons-material";
import { useFirestoreCollection } from "../../../helpers/firebaseHooks";
import SearchIcon from "@mui/icons-material/Search";

export const Usuarios = ({ colors, onSectionChange }) => {
  const {
    data: usuarios,
    loading,
    error,
    remove,
  } = useFirestoreCollection("usuarios");
  const [searchTerm, setSearchTerm] = useState("");
  const [tabActivo, setTabActivo] = useState("todos");

  // Filtrar usuarios por tipo y búsqueda
  const usuariosFiltrados = useMemo(() => {
    let filtrados = usuarios;

    // Filtrar por tipo de usuario
    if (tabActivo !== "todos") {
      filtrados = filtrados.filter((usuario) => usuario.rol === tabActivo);
    }

    // Filtrar por búsqueda
    if (searchTerm.trim()) {
      filtrados = filtrados.filter(
        (usuario) =>
          usuario.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          usuario.apellido?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          usuario.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          usuario.nick?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    return filtrados;
  }, [usuarios, searchTerm, tabActivo]);

  const handleDelete = async (usuarioId) => {
    if (confirm("¿Estás seguro de que deseas eliminar este usuario?")) {
      try {
        await remove(usuarioId);
      } catch (err) {
        console.error("Error al eliminar usuario:", err);
      }
    }
  };

  const handleEdit = (usuario) => {
    onSectionChange("editar-usuario", usuario);
  };

  return (
    <Box>
      <Typography
        variant="h4"
        sx={{ color: colors.textActive, fontWeight: 700, mb: 4 }}
      >
        Gestión de Usuarios
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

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
            onClick={() => onSectionChange("crear-usuario")}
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
            <PersonAddIcon /> Crear Usuario
          </Button>
          <TextField
            variant="outlined"
            size="small"
            placeholder="Buscar por nombre, email, nick..."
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

      {/* Tabs para filtrar por tipo de usuario */}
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
        <Tab label="Vecino" value="vecino" />
        <Tab label="Manzanero" value="manzanero" />
        <Tab label="Promotor" value="promotor" />
      </Tabs>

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
              {["Nombre", "Apellido", "Email", "Nick", "Rol", "Acciones"].map(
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
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  sx={{ textAlign: "center", py: 3, color: colors.textPrimary }}
                >
                  Cargando usuarios...
                </TableCell>
              </TableRow>
            ) : usuariosFiltrados.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  sx={{ textAlign: "center", py: 3, color: colors.textPrimary }}
                >
                  No hay usuarios registrados
                </TableCell>
              </TableRow>
            ) : (
              usuariosFiltrados.map((usuario) => (
                <TableRow
                  key={usuario.id}
                  onClick={() => handleEdit(usuario)}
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
                    {usuario.nombre || "-"}
                  </TableCell>
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    {usuario.apellido || "-"}
                  </TableCell>
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    {usuario.email || "-"}
                  </TableCell>
                  <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                    {usuario.nick || "-"}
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
                      {usuario.rol || "vecino"}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ border: "none" }}>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <IconButton
                        size="small"
                        sx={{ color: colors.deleteIcon }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(usuario.id);
                        }}
                      >
                        <DeleteOutlined />
                      </IconButton>
                      <IconButton
                        size="small"
                        sx={{ color: colors.editIcon }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(usuario);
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
