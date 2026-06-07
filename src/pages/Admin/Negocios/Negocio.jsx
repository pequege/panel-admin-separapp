import { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  IconButton,
  Avatar,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  Paper,
  Grid,
  Divider,
} from "@mui/material";
import { ArrowBack, PhotoCamera, Save, Cancel } from "@mui/icons-material";
import { updateDocument } from "../../../helpers/firestoreHelper";

export const Negocio = ({ colors = {}, negocio = null, onBack = () => {} }) => {
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState(negocio || {});
  const [previewImage, setPreviewImage] = useState(negocio?.logo || null);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const CATEGORIAS = [
    "Gastronomía",
    "Mascotas",
    "Combustible",
    "Servicios",
    "Belleza",
    "Tecnología",
    "Deportes",
    "Hogar y construcción",
    "Moda",
    "Viaje",
    "Salud",
    "Transporte",
    "Otros",
  ];

  const defaultColors = {
    cardBg: "#1e1e2e",
    textPrimary: "#e0e0e0",
    textActive: "#ffffff",
    activeAction: "#00b54a",
    inputBg: "#2d2d3d",
    borderColor: "rgba(255, 255, 255, 0.1)",
    ...colors,
  };

  // Si no hay negocio, mostrar mensaje
  if (!negocio) {
    return (
      <Box sx={{ p: 3 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={onBack}
          sx={{
            color: defaultColors.textPrimary,
            textTransform: "none",
            mb: 2,
            "&:hover": { color: defaultColors.textActive },
          }}
        >
          Volver
        </Button>
        <Alert severity="warning">No se ha seleccionado un negocio</Alert>
      </Box>
    );
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
        setFormData({
          ...formData,
          logo: reader.result,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nombre?.trim()) newErrors.nombre = "El nombre del negocio es requerido";
    if (!formData.linkRedSocial?.trim()) newErrors.linkRedSocial = "El link de red social es requerido";
    if (!formData.categoria) newErrors.categoria = "La categoría es requerida";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const updatedData = {
        nombre: formData.nombre,
        linkRedSocial: formData.linkRedSocial,
        direccion: formData.direccion || null,
        categoria: formData.categoria,
        logo: formData.logo,
      };

      await updateDocument("negocios", negocio.id, updatedData);
      setSuccessMessage("Negocio actualizado correctamente");
      setEditMode(false);

      setTimeout(() => {
        setSuccessMessage("");
        onBack();
      }, 2000);
    } catch (error) {
      console.error("Error al actualizar negocio:", error);
      setErrors({ submit: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData(negocio);
    setPreviewImage(negocio.logo || null);
    setEditMode(false);
    setErrors({});
  };

  return (
    <Box>
      {/* Header con botón de volver */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 3, gap: 2 }}>
        <IconButton
          onClick={onBack}
          sx={{
            color: defaultColors.textPrimary,
            "&:hover": { color: defaultColors.textActive, bgcolor: defaultColors.inputBg },
          }}
        >
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" sx={{ color: defaultColors.textActive, fontWeight: 700 }}>
          {editMode ? "Editar Negocio" : "Información del Negocio"}
        </Typography>
      </Box>

      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {successMessage}
        </Alert>
      )}

      {errors.submit && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errors.submit}
        </Alert>
      )}

      {/* Contenedor principal */}
      <Grid container spacing={3}>
        {/* Tarjeta principal con información */}
        <Grid item xs={12} md={8}>
          <Paper
            sx={{
              bgcolor: defaultColors.cardBg,
              borderRadius: 3,
              p: 4,
              boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
            }}
          >
            <Grid container spacing={3}>
              {/* Logo */}
              <Grid item xs={12} sx={{ textAlign: "center" }}>
                <Box sx={{ position: "relative", display: "inline-block", mb: 2 }}>
                  <Avatar
                    src={previewImage}
                    sx={{
                      width: 120,
                      height: 120,
                      bgcolor: defaultColors.activeAction,
                      fontSize: "3rem",
                      border: `3px solid ${defaultColors.activeAction}`,
                    }}
                  >
                    🏪
                  </Avatar>
                  {editMode && (
                    <IconButton
                      size="small"
                      component="label"
                      sx={{
                        position: "absolute",
                        bottom: 0,
                        right: 0,
                        bgcolor: defaultColors.activeAction,
                        color: defaultColors.textActive,
                        "&:hover": { bgcolor: "#00a040" },
                      }}
                    >
                      <PhotoCamera fontSize="small" />
                      <input
                        hidden
                        accept="image/*"
                        type="file"
                        onChange={handleImageChange}
                      />
                    </IconButton>
                  )}
                </Box>
              </Grid>

              {/* Nombre de Negocio */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Nombre del Negocio"
                  name="nombre"
                  value={formData.nombre || ""}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  error={!!errors.nombre}
                  helperText={errors.nombre}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      color: defaultColors.textPrimary,
                      bgcolor: editMode ? defaultColors.inputBg : "transparent",
                      "& fieldset": {
                        borderColor: errors.nombre
                          ? "#e74c3c"
                          : defaultColors.borderColor,
                      },
                      "&:hover fieldset": {
                        borderColor: errors.nombre ? "#e74c3c" : defaultColors.borderColor,
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: defaultColors.activeAction,
                      },
                    },
                    "& .MuiInputBase-input.Mui-disabled": {
                      color: defaultColors.textPrimary,
                      WebkitTextFillColor: defaultColors.textPrimary,
                    },
                    "& .MuiInputLabel-root": {
                      color: defaultColors.textPrimary,
                    },
                  }}
                />
              </Grid>

              {/* Categoría */}
              <Grid item xs={12} sm={6}>
                <FormControl
                  fullWidth
                  disabled={!editMode}
                  error={!!errors.categoria}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      color: defaultColors.textPrimary,
                      bgcolor: editMode ? defaultColors.inputBg : "transparent",
                      "& fieldset": {
                        borderColor: errors.categoria
                          ? "#e74c3c"
                          : defaultColors.borderColor,
                      },
                      "&:hover fieldset": {
                        borderColor: errors.categoria ? "#e74c3c" : defaultColors.borderColor,
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: defaultColors.activeAction,
                      },
                    },
                    "& .MuiInputLabel-root": {
                      color: defaultColors.textPrimary,
                    },
                  }}
                >
                  <InputLabel id="categoria-label">Categoría</InputLabel>
                  <Select
                    labelId="categoria-label"
                    name="categoria"
                    value={formData.categoria || ""}
                    onChange={handleInputChange}
                    label="Categoría"
                  >
                    {CATEGORIAS.map((cat) => (
                      <MenuItem key={cat} value={cat}>
                        {cat}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {errors.categoria && (
                  <Typography variant="caption" sx={{ color: "#e74c3c" }}>
                    {errors.categoria}
                  </Typography>
                )}
              </Grid>

              {/* Link Red Social */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Link Red Social"
                  name="linkRedSocial"
                  type="url"
                  value={formData.linkRedSocial || ""}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  error={!!errors.linkRedSocial}
                  helperText={errors.linkRedSocial || "Ej: https://instagram.com/tunegocio"}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      color: defaultColors.textPrimary,
                      bgcolor: editMode ? defaultColors.inputBg : "transparent",
                      "& fieldset": {
                        borderColor: errors.linkRedSocial
                          ? "#e74c3c"
                          : defaultColors.borderColor,
                      },
                      "&:hover fieldset": {
                        borderColor: errors.linkRedSocial ? "#e74c3c" : defaultColors.borderColor,
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: defaultColors.activeAction,
                      },
                    },
                    "& .MuiInputBase-input.Mui-disabled": {
                      color: defaultColors.textPrimary,
                      WebkitTextFillColor: defaultColors.textPrimary,
                    },
                    "& .MuiInputLabel-root": {
                      color: defaultColors.textPrimary,
                    },
                  }}
                />
              </Grid>

              {/* Dirección Física (Opcional) */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Dirección Física"
                  name="direccion"
                  value={formData.direccion || ""}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  placeholder="Opcional"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      color: defaultColors.textPrimary,
                      bgcolor: editMode ? defaultColors.inputBg : "transparent",
                      "& fieldset": {
                        borderColor: defaultColors.borderColor,
                      },
                      "&:hover fieldset": {
                        borderColor: defaultColors.borderColor,
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: defaultColors.activeAction,
                      },
                    },
                    "& .MuiInputBase-input.Mui-disabled": {
                      color: defaultColors.textPrimary,
                      WebkitTextFillColor: defaultColors.textPrimary,
                    },
                    "& .MuiInputLabel-root": {
                      color: defaultColors.textPrimary,
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ borderColor: defaultColors.borderColor }} />
              </Grid>

              {/* Botones de acción */}
              <Grid item xs={12} sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
                {editMode ? (
                  <>
                    <Button
                      variant="outlined"
                      startIcon={<Cancel />}
                      onClick={handleCancel}
                      sx={{
                        color: defaultColors.textPrimary,
                        borderColor: defaultColors.borderColor,
                        textTransform: "none",
                        "&:hover": {
                          bgcolor: defaultColors.inputBg,
                          borderColor: defaultColors.textPrimary,
                        },
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<Save />}
                      onClick={handleSave}
                      disabled={loading}
                      sx={{
                        bgcolor: defaultColors.activeAction,
                        color: defaultColors.textActive,
                        textTransform: "none",
                        "&:hover": { bgcolor: "#00a040" },
                      }}
                    >
                      {loading ? "Guardando..." : "Guardar Cambios"}
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="contained"
                    startIcon={<PhotoCamera />}
                    onClick={() => setEditMode(true)}
                    sx={{
                      bgcolor: defaultColors.activeAction,
                      color: defaultColors.textActive,
                      textTransform: "none",
                      "&:hover": { bgcolor: "#00a040" },
                    }}
                  >
                    Editar Negocio
                  </Button>
                )}
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Tarjeta lateral con información adicional */}
        <Grid item xs={12} md={4}>
          <Paper
            sx={{
              bgcolor: defaultColors.cardBg,
              borderRadius: 3,
              p: 3,
              boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
            }}
          >
            <Typography variant="h6" sx={{ color: defaultColors.textActive, mb: 2, fontWeight: 600 }}>
              Información Adicional
            </Typography>
            <Divider sx={{ borderColor: defaultColors.borderColor, mb: 2 }} />

            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box>
                <Typography sx={{ color: defaultColors.textPrimary, fontSize: "0.85rem" }}>
                  ID del Negocio
                </Typography>
                <Typography sx={{ color: defaultColors.textActive, fontWeight: 500, wordBreak: "break-all" }}>
                  {negocio.id}
                </Typography>
              </Box>

              <Box>
                <Typography sx={{ color: defaultColors.textPrimary, fontSize: "0.85rem" }}>
                  Categoría Actual
                </Typography>
                <Box
                  sx={{
                    display: "inline-block",
                    bgcolor: defaultColors.activeAction + "30",
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 1,
                    mt: 0.5,
                  }}
                >
                  <Typography sx={{ color: defaultColors.activeAction, fontWeight: 600, fontSize: "0.9rem" }}>
                    {formData.categoria || "No especificada"}
                  </Typography>
                </Box>
              </Box>

              <Box>
                <Typography sx={{ color: defaultColors.textPrimary, fontSize: "0.85rem" }}>
                  Red Social
                </Typography>
                {formData.linkRedSocial ? (
                  <a
                    href={formData.linkRedSocial}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: defaultColors.activeAction, textDecoration: "none", wordBreak: "break-all" }}
                  >
                    Ver perfil
                  </a>
                ) : (
                  <Typography sx={{ color: defaultColors.textActive, fontWeight: 500 }}>
                    No disponible
                  </Typography>
                )}
              </Box>

              <Box>
                <Typography sx={{ color: defaultColors.textPrimary, fontSize: "0.85rem" }}>
                  Fecha de Creación
                </Typography>
                <Typography sx={{ color: defaultColors.textActive, fontWeight: 500 }}>
                  {negocio.fechaCreacion
                    ? new Date(negocio.fechaCreacion.toDate?.() || negocio.fechaCreacion).toLocaleDateString("es-ES")
                    : "No disponible"}
                </Typography>
              </Box>

              <Box>
                <Typography sx={{ color: defaultColors.textPrimary, fontSize: "0.85rem" }}>
                  Estado
                </Typography>
                <Box
                  sx={{
                    display: "inline-block",
                    bgcolor: negocio.activo ? "#4caf5030" : "#f4433630",
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 1,
                    mt: 0.5,
                  }}
                >
                  <Typography sx={{ color: negocio.activo ? "#4caf50" : "#f44336", fontWeight: 600, fontSize: "0.9rem" }}>
                    {negocio.activo ? "Activo" : "Inactivo"}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};
