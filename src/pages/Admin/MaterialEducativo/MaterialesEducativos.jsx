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
import LibraryAddIcon from "@mui/icons-material/LibraryAdd";
import {
  DeleteOutlined,
  EditOutlined,
  FilterListOutlined,
  OpenInNew,
} from "@mui/icons-material";
import { useFirestoreCollection } from "../../../helpers/firebaseHooks";
import SearchIcon from "@mui/icons-material/Search";

export const MaterialesEducativos = ({ colors, onSectionChange }) => {
  const {
    data: materiales,
    loading,
    error,
    remove,
  } = useFirestoreCollection("materialesEducativos");
  const [searchTerm, setSearchTerm] = useState("");
  const [tabActivo, setTabActivo] = useState("todos");

  // Filtrar materiales por tipo y búsqueda
  const materialesFiltrados = useMemo(() => {
    let filtrados = materiales;

    // Filtrar por tipo de material
    if (tabActivo !== "todos") {
      filtrados = filtrados.filter((material) => material.tipo === tabActivo);
    }

    // Filtrar por búsqueda
    if (searchTerm.trim()) {
      filtrados = filtrados.filter(
        (material) =>
          material.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          material.descripcion
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()),
      );
    }

    return filtrados;
  }, [materiales, searchTerm, tabActivo]);

  // Manejar eliminación de material
  const handleDelete = async (materialId) => {
    if (confirm("¿Estás seguro de que deseas eliminar este material?")) {
      try {
        await remove(materialId);
      } catch (err) {
        console.error("Error al eliminar material:", err);
      }
    }
  };

  // Manejar edición de material
  const handleEdit = (material) => {
    onSectionChange("editar-material", material);
  };

  // Definir columnas de la tabla
  const columnaseMaterial = [
    { key: "titulo", label: "Título" },
    { key: "tipo", label: "Tipo" },
    { key: "puntos", label: "Puntos" },
    { key: "url", label: "URL" },
    { key: "acciones", label: "Acciones" },
  ];

  return (
    <Box>
      <Typography
        variant="h4"
        sx={{ color: colors.textActive, fontWeight: 700, mb: 4 }}
      >
        Materiales Educativos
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
            onClick={() => onSectionChange("crear-material")}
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
            <LibraryAddIcon /> Crear Material
          </Button>
          {/* Campo de búsqueda */}
          <TextField
            variant="outlined"
            size="small"
            placeholder="Buscar por título..."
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

      {/* Tabs para filtrar por tipo de material */}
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
        <Tab label="Video" value="video" />
        <Tab label="Lectura" value="lectura" />
      </Tabs>

      {/* Tabla de materiales */}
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
              {columnaseMaterial.map((columna) => (
                <TableCell
                  key={columna.key}
                  sx={{
                    color: colors.textPrimary,
                    fontWeight: 600,
                    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                  }}
                >
                  {columna.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                {[...Array(5)].map((_, index) => (
                  <TableCell key={index} sx={{ border: "none", py: 2 }}>
                    <Skeleton variant="text" />
                  </TableCell>
                ))}
              </TableRow>
            ) : materialesFiltrados.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  sx={{ textAlign: "center", py: 3, color: colors.textPrimary }}
                >
                  No hay materiales registrados
                </TableCell>
              </TableRow>
            ) : (
              materialesFiltrados.map((material) => (
                <TableRow
                  key={material.id}
                  onClick={() => handleEdit(material)}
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
                  {columnaseMaterial.map((columna) => {
                    if (columna.key === "acciones") {
                      return (
                        <TableCell key={columna.key} sx={{ border: "none" }}>
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <IconButton
                              size="small"
                              sx={{ color: colors.deleteIcon }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(material.id);
                              }}
                              title="Eliminar"
                            >
                              <DeleteOutlined />
                            </IconButton>
                            <IconButton
                              size="small"
                              sx={{ color: colors.editIcon }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEdit(material);
                              }}
                              title="Editar"
                            >
                              <EditOutlined />
                            </IconButton>
                          </Box>
                        </TableCell>
                      );
                    }

                    if (columna.key === "url") {
                      return (
                        <TableCell
                          key={columna.key}
                          sx={{ color: colors.textPrimary, border: "none" }}
                        >
                          {material[columna.key] ? (
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <a
                                href={material[columna.key]}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  color: colors.activeAction,
                                  textDecoration: "none",
                                }}
                              >
                                Abrir
                              </a>
                              <OpenInNew
                                sx={{ fontSize: 16, color: colors.activeAction }}
                              />
                            </Box>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                      );
                    }

                    if (columna.key === "puntos") {
                      return (
                        <TableCell
                          key={columna.key}
                          sx={{ color: colors.textPrimary, border: "none" }}
                        >
                          <Box
                            sx={{
                              display: "inline-block",
                              bgcolor: colors.activeAction + "30",
                              px: 1.5,
                              py: 0.5,
                              borderRadius: 1,
                            }}
                          >
                            {material[columna.key] || "0"}
                          </Box>
                        </TableCell>
                      );
                    }

                    if (columna.key === "tipo") {
                      const tipoLabel =
                        material[columna.key] === "video"
                          ? "🎥 Video"
                          : "📖 Lectura";
                      return (
                        <TableCell
                          key={columna.key}
                          sx={{ color: colors.textPrimary, border: "none" }}
                        >
                          {tipoLabel}
                        </TableCell>
                      );
                    }

                    return (
                      <TableCell
                        key={columna.key}
                        sx={{
                          color: colors.textPrimary,
                          border: "none",
                        }}
                      >
                        {material[columna.key] || "-"}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
