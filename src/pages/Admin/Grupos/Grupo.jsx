import { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  IconButton,
  Alert,
  Paper,
  FormControlLabel,
  Checkbox,
  CircularProgress,
} from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { createDocument, updateDocument } from "../../../helpers/firestoreHelper";
import { useFirestoreCollection } from "../../../helpers/firebaseHooks";

export const Grupo = ({ colors = {}, onBack = () => {}, grupo = null }) => {
  const initialFormData = grupo
    ? {
        nombre: grupo.nombre || "",
        capacidad: grupo.capacidad || "",
        fechaInicio: grupo.fechaInicio || "",
        fechaFin: grupo.fechaFin || "",
        usuarios: grupo.usuarios || [],
      }
    : {
        nombre: "",
        capacidad: "",
        fechaInicio: "",
        fechaFin: "",
        usuarios: [],
      };

  const [formData, setFormData] = useState(initialFormData);

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const { data: usuariosDisponibles } = useFirestoreCollection("usuarios");

  const defaultColors = {
    cardBg: "#1e1e2e",
    textPrimary: "#e0e0e0",
    textActive: "#ffffff",
    activeAction: "#00b54a",
    inputBg: "#2d2d3d",
    borderColor: "rgba(255, 255, 255, 0.1)",
    ...colors,
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Validar que capacidad sea positivo
    if (name === "capacidad") {
      const numValue = parseInt(value) || "";
      setFormData({
        ...formData,
        [name]: numValue,
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
    
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const handleUsuarioToggle = (usuarioId) => {
    setFormData((prev) => ({
      ...prev,
      usuarios: prev.usuarios.includes(usuarioId)
        ? prev.usuarios.filter((id) => id !== usuarioId)
        : [...prev.usuarios, usuarioId],
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre del grupo es obligatorio";
    }

    if (!formData.capacidad) {
      newErrors.capacidad = "La capacidad es obligatoria";
    } else if (parseInt(formData.capacidad) <= 0) {
      newErrors.capacidad = "La capacidad debe ser un número positivo";
    }

    if (!formData.fechaInicio) {
      newErrors.fechaInicio = "La fecha de inicio es obligatoria";
    }

    if (!formData.fechaFin) {
      newErrors.fechaFin = "La fecha de fin es obligatoria";
    }

    if (formData.fechaInicio && formData.fechaFin) {
      const inicio = new Date(formData.fechaInicio);
      const fin = new Date(formData.fechaFin);
      if (inicio >= fin) {
        newErrors.fechaFin = "La fecha de fin debe ser posterior a la fecha de inicio";
      }
    }

    if (formData.usuarios.length === 0) {
      newErrors.usuarios = "Debe seleccionar al menos un usuario";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const grupoData = {
        nombre: formData.nombre,
        capacidad: parseInt(formData.capacidad),
        fechaInicio: formData.fechaInicio,
        fechaFin: formData.fechaFin,
        usuarios: formData.usuarios,
        cantidadUsuarios: formData.usuarios.length,
        activo: true,
      };

      if (grupo && grupo.id) {
        // Actualizar grupo existente
        await updateDocument("grupos", grupo.id, grupoData);
        setSuccessMessage("Grupo actualizado exitosamente");
      } else {
        // Crear nuevo grupo
        await createDocument("grupos", grupoData);
        setSuccessMessage("Grupo creado exitosamente");
      }

      setTimeout(() => {
        setSuccessMessage("");
        onBack();
      }, 2000);
    } catch (error) {
      console.error("Error al guardar grupo:", error);
      setSuccessMessage("Error al guardar el grupo. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 700, mx: "auto", p: 3 }}>
      {/* Header con botón de retroceso */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 3, gap: 2 }}>
        <IconButton
          onClick={onBack}
          sx={{
            bgcolor: defaultColors.borderColor,
            color: defaultColors.textPrimary,
            "&:hover": { bgcolor: "rgba(255, 255, 255, 0.2)" },
          }}
        >
          <ArrowBack />
        </IconButton>
        <Typography
          variant="h4"
          sx={{
            color: defaultColors.textActive,
            fontWeight: 700,
          }}
        >
          {grupo ? "Editar grupo" : "Crear nuevo grupo"}
        </Typography>
      </Box>

      {successMessage && (
        <Alert severity={successMessage.includes("Error") ? "error" : "success"} sx={{ mb: 3 }}>
          {successMessage}
        </Alert>
      )}

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          bgcolor: defaultColors.cardBg,
          borderRadius: 3,
          p: 4,
          boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
        }}
      >
        {/* Nombre del grupo */}
        <TextField
          fullWidth
          name="nombre"
          label="Nombre del grupo"
          value={formData.nombre}
          onChange={handleInputChange}
          error={!!errors.nombre}
          helperText={errors.nombre}
          required
          sx={{
            mb: 2.5,
            "& .MuiOutlinedInput-root": {
              color: defaultColors.textPrimary,
              bgcolor: defaultColors.inputBg,
              "& fieldset": {
                borderColor: defaultColors.borderColor,
              },
              "&:hover fieldset": {
                borderColor: "rgba(255, 255, 255, 0.2)",
              },
              "&.Mui-focused fieldset": {
                borderColor: defaultColors.activeAction,
              },
            },
            "& .MuiInputBase-input::placeholder": {
              color: defaultColors.textPrimary,
              opacity: 0.7,
            },
          }}
          InputLabelProps={{
            sx: {
              color: defaultColors.textPrimary,
              "&.Mui-focused": {
                color: defaultColors.activeAction,
              },
            },
          }}
        />

        {/* Capacidad */}
        <TextField
          fullWidth
          name="capacidad"
          label="Capacidad (número de usuarios)"
          type="number"
          inputProps={{ min: "1" }}
          value={formData.capacidad}
          onChange={handleInputChange}
          error={!!errors.capacidad}
          helperText={errors.capacidad}
          required
          sx={{
            mb: 2.5,
            "& .MuiOutlinedInput-root": {
              color: defaultColors.textPrimary,
              bgcolor: defaultColors.inputBg,
              "& fieldset": {
                borderColor: defaultColors.borderColor,
              },
              "&:hover fieldset": {
                borderColor: "rgba(255, 255, 255, 0.2)",
              },
              "&.Mui-focused fieldset": {
                borderColor: defaultColors.activeAction,
              },
            },
            "& .MuiInputBase-input::placeholder": {
              color: defaultColors.textPrimary,
              opacity: 0.7,
            },
          }}
          InputLabelProps={{
            sx: {
              color: defaultColors.textPrimary,
              "&.Mui-focused": {
                color: defaultColors.activeAction,
              },
            },
          }}
        />

        {/* Fecha de inicio */}
        <TextField
          fullWidth
          name="fechaInicio"
          label="Fecha de inicio"
          type="date"
          value={formData.fechaInicio}
          onChange={handleInputChange}
          error={!!errors.fechaInicio}
          helperText={errors.fechaInicio}
          required
          InputLabelProps={{ shrink: true }}
          sx={{
            mb: 2.5,
            "& .MuiOutlinedInput-root": {
              color: defaultColors.textPrimary,
              bgcolor: defaultColors.inputBg,
              "& fieldset": {
                borderColor: defaultColors.borderColor,
              },
              "&:hover fieldset": {
                borderColor: "rgba(255, 255, 255, 0.2)",
              },
              "&.Mui-focused fieldset": {
                borderColor: defaultColors.activeAction,
              },
            },
          }}
          InputLabelProps={{
            sx: {
              color: defaultColors.textPrimary,
              "&.Mui-focused": {
                color: defaultColors.activeAction,
              },
            },
          }}
        />

        {/* Fecha de fin */}
        <TextField
          fullWidth
          name="fechaFin"
          label="Fecha de fin"
          type="date"
          value={formData.fechaFin}
          onChange={handleInputChange}
          error={!!errors.fechaFin}
          helperText={errors.fechaFin}
          required
          InputLabelProps={{ shrink: true }}
          sx={{
            mb: 3,
            "& .MuiOutlinedInput-root": {
              color: defaultColors.textPrimary,
              bgcolor: defaultColors.inputBg,
              "& fieldset": {
                borderColor: defaultColors.borderColor,
              },
              "&:hover fieldset": {
                borderColor: "rgba(255, 255, 255, 0.2)",
              },
              "&.Mui-focused fieldset": {
                borderColor: defaultColors.activeAction,
              },
            },
          }}
          InputLabelProps={{
            sx: {
              color: defaultColors.textPrimary,
              "&.Mui-focused": {
                color: defaultColors.activeAction,
              },
            },
          }}
        />

        {/* Selección de usuarios */}
        <Box sx={{ mb: 3 }}>
          <Typography
            variant="subtitle1"
            sx={{
              color: defaultColors.textActive,
              fontWeight: 600,
              mb: 2,
            }}
          >
            Seleccionar usuarios (máx. {formData.capacidad || "N/A"})
          </Typography>

          {errors.usuarios && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errors.usuarios}
            </Alert>
          )}

          <Paper
            sx={{
              bgcolor: defaultColors.inputBg,
              borderRadius: 2,
              p: 2,
              maxHeight: 300,
              overflowY: "auto",
              border: `1px solid ${defaultColors.borderColor}`,
            }}
          >
            {usuariosDisponibles.length === 0 ? (
              <Typography sx={{ color: defaultColors.textPrimary }}>
                No hay usuarios disponibles
              </Typography>
            ) : (
              usuariosDisponibles.map((usuario) => (
                <FormControlLabel
                  key={usuario.id}
                  control={
                    <Checkbox
                      checked={formData.usuarios.includes(usuario.id)}
                      onChange={() => handleUsuarioToggle(usuario.id)}
                      disabled={
                        formData.usuarios.length >= formData.capacidad &&
                        !formData.usuarios.includes(usuario.id)
                      }
                      sx={{
                        color: defaultColors.textPrimary,
                        "&.Mui-checked": {
                          color: defaultColors.activeAction,
                        },
                      }}
                    />
                  }
                  label={`${usuario.nombre} ${usuario.apellido}`}
                  sx={{
                    display: "block",
                    color: defaultColors.textPrimary,
                    mb: 1,
                  }}
                />
              ))
            )}
          </Paper>

          <Typography
            variant="caption"
            sx={{
              color: defaultColors.textPrimary,
              display: "block",
              mt: 1,
            }}
          >
            {formData.usuarios.length} / {formData.capacidad || 0} usuarios seleccionados
          </Typography>
        </Box>

        {/* Botones de acción */}
        <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end", mt: 4 }}>
          <Button
            onClick={onBack}
            sx={{
              color: defaultColors.textPrimary,
              borderColor: defaultColors.borderColor,
              border: `1px solid ${defaultColors.borderColor}`,
              textTransform: "none",
              px: 3,
              py: 1,
              "&:hover": { bgcolor: "rgba(255, 255, 255, 0.05)" },
            }}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={loading}
            sx={{
              bgcolor: defaultColors.activeAction,
              color: defaultColors.textActive,
              textTransform: "none",
              fontWeight: 600,
              px: 3,
              py: 1,
              borderRadius: 1,
              "&:hover": { bgcolor: "#00a040" },
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            {loading && <CircularProgress size={20} />}
            {grupo ? "Actualizar grupo" : "Crear grupo"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};
