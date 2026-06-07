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

export const Usuario = ({ colors = {}, usuario = null, onBack = () => {} }) => {
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState(usuario || {});
  const [previewImage, setPreviewImage] = useState(usuario?.imagen || null);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const defaultColors = {
    cardBg: "#1e1e2e",
    textPrimary: "#e0e0e0",
    textActive: "#ffffff",
    activeAction: "#00b54a",
    inputBg: "#2d2d3d",
    borderColor: "rgba(255, 255, 255, 0.1)",
    ...colors,
  };

  // Si no hay usuario, mostrar mensaje
  if (!usuario) {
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
        <Alert severity="warning">No se ha seleccionado un usuario</Alert>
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
          imagen: reader.result,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nombre?.trim()) newErrors.nombre = "El nombre es requerido";
    if (!formData.apellido?.trim()) newErrors.apellido = "El apellido es requerido";
    if (!formData.email?.trim()) newErrors.email = "El email es requerido";
    if (!formData.nick?.trim()) newErrors.nick = "El nick es requerido";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const updatedData = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        dni: formData.dni,
        nick: formData.nick,
        email: formData.email,
        rol: formData.rol,
        imagen: formData.imagen,
      };

      await updateDocument("usuarios", usuario.id, updatedData);
      setSuccessMessage("Usuario actualizado correctamente");
      setEditMode(false);

      setTimeout(() => {
        setSuccessMessage("");
        onBack();
      }, 2000);
    } catch (error) {
      console.error("Error al actualizar usuario:", error);
      setErrors({ submit: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData(usuario);
    setPreviewImage(usuario.imagen || null);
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
          {editMode ? "Editar Usuario" : "Información del Usuario"}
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
              {/* Avatar */}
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
                    {formData.nombre?.charAt(0).toUpperCase()}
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

              {/* Nombre */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Nombre"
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

              {/* Apellido */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Apellido"
                  name="apellido"
                  value={formData.apellido || ""}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  error={!!errors.apellido}
                  helperText={errors.apellido}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      color: defaultColors.textPrimary,
                      bgcolor: editMode ? defaultColors.inputBg : "transparent",
                      "& fieldset": {
                        borderColor: errors.apellido
                          ? "#e74c3c"
                          : defaultColors.borderColor,
                      },
                      "&:hover fieldset": {
                        borderColor: errors.apellido ? "#e74c3c" : defaultColors.borderColor,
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

              {/* Email */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email || ""}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  error={!!errors.email}
                  helperText={errors.email}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      color: defaultColors.textPrimary,
                      bgcolor: editMode ? defaultColors.inputBg : "transparent",
                      "& fieldset": {
                        borderColor: errors.email ? "#e74c3c" : defaultColors.borderColor,
                      },
                      "&:hover fieldset": {
                        borderColor: errors.email ? "#e74c3c" : defaultColors.borderColor,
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

              {/* Nick */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Nick"
                  name="nick"
                  value={formData.nick || ""}
                  onChange={handleInputChange}
                  disabled={!editMode}
                  error={!!errors.nick}
                  helperText={errors.nick}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      color: defaultColors.textPrimary,
                      bgcolor: editMode ? defaultColors.inputBg : "transparent",
                      "& fieldset": {
                        borderColor: errors.nick ? "#e74c3c" : defaultColors.borderColor,
                      },
                      "&:hover fieldset": {
                        borderColor: errors.nick ? "#e74c3c" : defaultColors.borderColor,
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

              {/* DNI */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="DNI"
                  name="dni"
                  value={formData.dni || ""}
                  onChange={handleInputChange}
                  disabled={!editMode}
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

              {/* Rol */}
              <Grid item xs={12} sm={6}>
                <FormControl
                  fullWidth
                  disabled={!editMode}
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
                    "& .MuiInputLabel-root": {
                      color: defaultColors.textPrimary,
                    },
                  }}
                >
                  <InputLabel id="rol-label">Rol</InputLabel>
                  <Select
                    labelId="rol-label"
                    name="rol"
                    value={formData.rol || "vecino"}
                    onChange={handleInputChange}
                    label="Rol"
                  >
                    <MenuItem value="vecino">Vecino</MenuItem>
                    <MenuItem value="colaborador">Colaborador</MenuItem>
                    <MenuItem value="administrador">Administrador</MenuItem>
                  </Select>
                </FormControl>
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
                    Editar Usuario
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
                  ID del Usuario
                </Typography>
                <Typography sx={{ color: defaultColors.textActive, fontWeight: 500, wordBreak: "break-all" }}>
                  {usuario.id}
                </Typography>
              </Box>

              <Box>
                <Typography sx={{ color: defaultColors.textPrimary, fontSize: "0.85rem" }}>
                  Rol Actual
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
                    {formData.rol || "vecino"}
                  </Typography>
                </Box>
              </Box>

              <Box>
                <Typography sx={{ color: defaultColors.textPrimary, fontSize: "0.85rem" }}>
                  Fecha de Creación
                </Typography>
                <Typography sx={{ color: defaultColors.textActive, fontWeight: 500 }}>
                  {usuario.createdAt
                    ? new Date(usuario.createdAt.toDate()).toLocaleDateString("es-ES")
                    : "No disponible"}
                </Typography>
              </Box>

              <Box>
                <Typography sx={{ color: defaultColors.textPrimary, fontSize: "0.85rem" }}>
                  Última Actualización
                </Typography>
                <Typography sx={{ color: defaultColors.textActive, fontWeight: 500 }}>
                  {usuario.updatedAt
                    ? new Date(usuario.updatedAt.toDate()).toLocaleDateString("es-ES")
                    : "No disponible"}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};
