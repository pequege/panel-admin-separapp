import { useState, useMemo } from "react";
import { Box, Button, IconButton, InputAdornment, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, Alert, Avatar } from "@mui/material"
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import { DeleteOutlined, EditOutlined, FilterListOutlined, Search } from "@mui/icons-material";
import { useFirestoreCollection } from "../../../helpers/firebaseHooks";

export const Negocios = ({ colors, onSectionChange }) => {
  const { data: negocios, loading, error, remove} = useFirestoreCollection('negocios');
  const [searchTerm, setSearchTerm] = useState("");

  // Filtrar negocios por búsqueda
    const negociosFiltrados = useMemo(() => {
      if (!searchTerm.trim()) {
        return negocios;
      }
      return negocios.filter(negocio =>
        negocio.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        negocio.direccion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        negocio.categoria?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        negocio.linkRedSocial?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }, [negocios, searchTerm]);

    const handleDelete = async (negocioId) => {
    if (confirm('¿Estás seguro de que deseas eliminar este negocio?')) {
      try {
        await remove(negocioId);
      } catch (err) {
        console.error('Error al eliminar negocio:', err);
      }
    }
  };

  const handleEdit = (negocio) => {
    onSectionChange("editar-negocio", negocio);
  };

  return (
    <Box>
    <Typography variant="h4" sx={{ color: colors.textActive, fontWeight: 700, mb: 4 }}>
      Negocios
    </Typography>
    {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
        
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
                onClick={() => onSectionChange("crear-negocio")}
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
                <AddBusinessIcon /> Crear Negocio
              </Button>
              <TextField
                variant="outlined"
                size="small"
                placeholder="Buscar por nombre, categoría, dirección..."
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
                  {["Logo", "Nombre", "Categoría", "Dirección", "Red Social", "Acciones"].map(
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
                    <TableCell colSpan={6} sx={{ textAlign: "center", py: 3, color: colors.textPrimary }}>
                      Cargando negocios...
                    </TableCell>
                  </TableRow>
                ) : negociosFiltrados.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} sx={{ textAlign: "center", py: 3, color: colors.textPrimary }}>
                      No hay negocios registrados
                    </TableCell>
                  </TableRow>
                ) : (
                  negociosFiltrados.map((negocio) => (
                    <TableRow
                      key={negocio.id}
                      onClick={() => handleEdit(negocio)}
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
                      {/* Logo */}
                      <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                        <Avatar
                          src={negocio.logo}
                          sx={{
                            width: 48,
                            height: 48,
                            bgcolor: colors.inputBg,
                            color: colors.textPrimary,
                          }}
                        >
                          🏪
                        </Avatar>
                      </TableCell>
                      {/* Nombre */}
                      <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                        {negocio.nombre || "-"}
                      </TableCell>
                      {/* Categoría */}
                      <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                        <Box sx={{ display: "inline-block", bgcolor: colors.activeAction + "30", px: 1.5, py: 0.5, borderRadius: 1 }}>
                          {negocio.categoria || "-"}
                        </Box>
                      </TableCell>
                      {/* Dirección */}
                      <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                        {negocio.direccion || "-"}
                      </TableCell>
                      {/* Link Red Social */}
                      <TableCell sx={{ color: colors.textPrimary, border: "none" }}>
                        {negocio.linkRedSocial ? (
                          <a href={negocio.linkRedSocial} target="_blank" rel="noopener noreferrer" style={{ color: colors.activeAction, textDecoration: "none" }}>
                            Ver perfil
                          </a>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      {/* Acciones */}
                      <TableCell sx={{ border: "none" }}>
                        <Box sx={{ display: "flex", gap: 1 }}>
                          <IconButton 
                            size="small" 
                            sx={{ color: colors.deleteIcon }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(negocio.id);
                            }}
                          >
                            <DeleteOutlined />
                          </IconButton>
                          <IconButton 
                            size="small" 
                            sx={{ color: colors.editIcon }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(negocio);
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
  )
}
