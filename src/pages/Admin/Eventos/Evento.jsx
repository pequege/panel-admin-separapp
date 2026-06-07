import { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  IconButton,
  Alert,
  Paper,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { ArrowBack, Save, Cancel } from "@mui/icons-material";
import { updateDocument } from "../../../helpers/firestoreHelper";

const DIAS_SEMANA = [
  { valor: "lunes", label: "Lunes" },
  { valor: "martes", label: "Martes" },
  { valor: "miercoles", label: "Miércoles" },
  { valor: "jueves", label: "Jueves" },
  { valor: "viernes", label: "Viernes" },
  { valor: "sabado", label: "Sábado" },
  { valor: "domingo", label: "Domingo" },
];

//const TODOS_LOS_DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];

export const Evento = ({ colors = {}, evento = null, onBack = () => {} }) => {
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState(evento || {});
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

  // Si no hay evento, mostrar mensaje
  if (!evento) {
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
        <Alert severity="warning">No se ha seleccionado un evento</Alert>
      </Box>
    );
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "duracion" || name === "puntos" ? Number(value) : value,
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const handleDiaChange = (dia) => {
    setFormData((prev) => {
      const diasActuales = prev.diasSemana || [];
      const nuevosDias = diasActuales.includes(dia)
        ? diasActuales.filter((d) => d !== dia)
        : [...diasActuales, dia];

      return {
        ...prev,
        diasSemana: nuevosDias,
      };
    });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.titulo?.trim()) newErrors.titulo = "El título es requerido";
    if (!formData.descripcion?.trim()) newErrors.descripcion = "La descripción es requerida";
    if (!formData.ubicacion?.trim()) newErrors.ubicacion = "La ubicación es requerida";
    
    // Validaciones solo si no es punto verde
    if (formData.tipoEvento !== "punto-verde") {
      if (!formData.fechaInicio?.trim()) newErrors.fechaInicio = "La fecha de inicio es requerida";
      if (!formData.horaInicio?.trim()) newErrors.horaInicio = "La hora de inicio es requerida";
    }
    
    if (!formData.duracion || formData.duracion <= 0) newErrors.duracion = "La duración debe ser un número positivo";
    
    // Validar puntos solo si es evento común
    if (formData.tipoEvento === "evento-comun") {
      if (formData.puntos === undefined || formData.puntos === null) newErrors.puntos = "Los puntos son requeridos";
    }
    
    // Validar que al menos un día esté seleccionado
    if (!formData.diasSemana || formData.diasSemana.length === 0) {
      newErrors.diasSemana = "Debe seleccionar al menos un día de la semana";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const updatedData = {
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        ubicacion: formData.ubicacion,
        fechaInicio: formData.tipoEvento === "punto-verde" ? null : formData.fechaInicio,
        horaInicio: formData.tipoEvento === "punto-verde" ? null : formData.horaInicio,
        duracion: Number(formData.duracion),
        puntos: formData.tipoEvento === "evento-comun" ? Number(formData.puntos) : 0,
        tipoEvento: formData.tipoEvento,
        diasSemana: formData.diasSemana,
      };

      await updateDocument("eventos", evento.id, updatedData);
      setSuccessMessage("Evento actualizado correctamente");
      setEditMode(false);

      setTimeout(() => {
        setSuccessMessage("");
        onBack();
      }, 2000);
    } catch (error) {
      console.error("Error al actualizar evento:", error);
      setErrors({ submit: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData(evento);
    setEditMode(false);
    setErrors({});
  };

  const textFieldProps = (disabled) => ({
    "& .MuiOutlinedInput-root": {
      color: defaultColors.textPrimary,
      bgcolor: disabled ? "transparent" : defaultColors.inputBg,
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
    "& .MuiInputBase-input.Mui-disabled": {
      color: defaultColors.textPrimary,
      WebkitTextFillColor: defaultColors.textPrimary,
    },
    "& .MuiInputLabel-root": {
      color: defaultColors.textPrimary,
    },
  });

  return (
    <Box sx={{ maxWidth: "600px", mx: "auto" }}>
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
          {editMode ? "Editar Evento" : "Información del Evento"}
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
      <Paper
        sx={{
          bgcolor: defaultColors.tableCard,
          borderRadius: 3,
          p: 4,
        }}
        elevation={3}
      >
        <Grid container spacing={3} sx={{ flexDirection: "column" }}>
          {/* Tipo de Evento */}
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth disabled={!editMode}>
              <InputLabel
                sx={{
                  color: defaultColors.textPrimary,
                  "&.Mui-focused": {
                    color: defaultColors.activeAction,
                  },
                }}
              >
                Tipo de Evento
              </InputLabel>
              <Select
                name="tipoEvento"
                value={formData.tipoEvento || "evento-comun"}
                onChange={handleInputChange}
                label="Tipo de Evento"
                sx={{
                  color: defaultColors.textPrimary,
                  bgcolor: editMode ? defaultColors.inputBg : "transparent",
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: defaultColors.borderColor,
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "rgba(255, 255, 255, 0.2)",
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: defaultColors.activeAction,
                  },
                  "& .MuiSvgIcon-root": {
                    color: defaultColors.textPrimary,
                  },
                }}
              >
                <MenuItem value="evento-comun">Evento Común</MenuItem>
                <MenuItem value="ecocanje">Ecocanje</MenuItem>
                <MenuItem value="punto-verde">Punto Verde</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Título */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Título"
              name="titulo"
              value={formData.titulo || ""}
              onChange={handleInputChange}
              disabled={!editMode}
              error={!!errors.titulo}
              helperText={errors.titulo}
              sx={textFieldProps(!editMode)}
            />
          </Grid>

          {/* Descripción */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Descripción"
              name="descripcion"
              value={formData.descripcion || ""}
              onChange={handleInputChange}
              disabled={!editMode}
              error={!!errors.descripcion}
              helperText={errors.descripcion}
              multiline
              rows={4}
              sx={textFieldProps(!editMode)}
            />
          </Grid>

          {/* Ubicación */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Ubicación"
              name="ubicacion"
              value={formData.ubicacion || ""}
              onChange={handleInputChange}
              disabled={!editMode}
              error={!!errors.ubicacion}
              helperText={errors.ubicacion}
              sx={textFieldProps(!editMode)}
            />
          </Grid>

          {/* Puntos - Solo para evento común */}
          {formData.tipoEvento === "evento-comun" && (
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Puntos"
                name="puntos"
                type="number"
                value={formData.puntos || ""}
                onChange={handleInputChange}
                disabled={!editMode}
                error={!!errors.puntos}
                helperText={errors.puntos}
                inputProps={{
                  min: "0",
                  step: "1",
                }}
                sx={textFieldProps(!editMode)}
              />
            </Grid>
          )}

          {/* Fecha de Inicio - Solo si no es punto verde */}
          {formData.tipoEvento !== "punto-verde" && (
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Fecha de Inicio"
                name="fechaInicio"
                type="date"
                value={formData.fechaInicio || ""}
                onChange={handleInputChange}
                disabled={!editMode}
                error={!!errors.fechaInicio}
                helperText={errors.fechaInicio}
                InputLabelProps={{
                  shrink: true,
                }}
                sx={textFieldProps(!editMode)}
              />
            </Grid>
          )}

          {/* Hora de Inicio - Solo si no es punto verde */}
          {formData.tipoEvento !== "punto-verde" && (
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Hora de Inicio"
                name="horaInicio"
                type="time"
                value={formData.horaInicio || ""}
                onChange={handleInputChange}
                disabled={!editMode}
                error={!!errors.horaInicio}
                helperText={errors.horaInicio}
                InputLabelProps={{
                  shrink: true,
                }}
                sx={textFieldProps(!editMode)}
              />
            </Grid>
          )}

          {/* Duración */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label={formData.tipoEvento === "punto-verde" ? "Duración (minutos)" : "Duración (minutos)"}
              name="duracion"
              type="number"
              value={formData.duracion || ""}
              onChange={handleInputChange}
              disabled={!editMode || formData.tipoEvento === "punto-verde"}
              error={!!errors.duracion}
              helperText={errors.duracion || (formData.tipoEvento === "punto-verde" ? "Preestablecido: 1440 minutos (24 horas)" : "")}
              inputProps={{
                min: "1",
                step: "1",
              }}
              sx={textFieldProps(!editMode)}
            />
          </Grid>

          {/* Días de la Semana */}
          <Grid item xs={12}>
            <Box>
              <Typography
                variant="subtitle2"
                sx={{
                  color: defaultColors.textPrimary,
                  fontWeight: 600,
                  mb: 1.5,
                }}
              >
                Días de la Semana {errors.diasSemana && <span style={{ color: "#f44336" }}>*</span>}
              </Typography>
              <FormGroup
                sx={{
                  bgcolor: editMode ? defaultColors.inputBg : "transparent",
                  p: 2,
                  borderRadius: 1,
                  border: `1px solid ${errors.diasSemana ? "#f44336" : defaultColors.borderColor}`,
                }}
              >
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 1 }}>
                  {DIAS_SEMANA.map((dia) => (
                    <FormControlLabel
                      key={dia.valor}
                      control={
                        <Checkbox
                          checked={formData.diasSemana?.includes(dia.valor) || false}
                          onChange={() => handleDiaChange(dia.valor)}
                          disabled={!editMode || formData.tipoEvento === "punto-verde"}
                          sx={{
                            color: defaultColors.textPrimary,
                            "&.Mui-checked": {
                              color: defaultColors.activeAction,
                            },
                            "&.Mui-disabled": {
                              color: "rgba(255, 255, 255, 0.3)",
                            },
                          }}
                        />
                      }
                      label={
                        <Typography sx={{ color: defaultColors.textPrimary }}>
                          {dia.label}
                        </Typography>
                      }
                    />
                  ))}
                </Box>
              </FormGroup>
              {errors.diasSemana && (
                <Typography variant="caption" sx={{ color: "#f44336", mt: 0.5, display: "block" }}>
                  {errors.diasSemana}
                </Typography>
              )}
            </Box>
          </Grid>

          {/* Botones de acción */}
          <Grid item xs={12}>
            <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end", mt: 3 }}>
              {editMode ? (
                <>
                  <Button
                    startIcon={<Save />}
                    variant="contained"
                    onClick={handleSave}
                    disabled={loading}
                    sx={{
                      bgcolor: defaultColors.activeAction,
                      color: "#fff",
                      fontWeight: 700,
                      textTransform: "none",
                      "&:hover": { bgcolor: "#00a040" },
                    }}
                  >
                    Guardar
                  </Button>
                  <Button
                    startIcon={<Cancel />}
                    variant="outlined"
                    onClick={handleCancel}
                    disabled={loading}
                    sx={{
                      color: defaultColors.textPrimary,
                      borderColor: defaultColors.borderColor,
                      textTransform: "none",
                      "&:hover": {
                        borderColor: defaultColors.textPrimary,
                        bgcolor: "rgba(255,255,255,0.05)",
                      },
                    }}
                  >
                    Cancelar
                  </Button>
                </>
              ) : (
                <Button
                  variant="contained"
                  onClick={() => setEditMode(true)}
                  sx={{
                    bgcolor: defaultColors.activeAction,
                    color: "#fff",
                    fontWeight: 700,
                    textTransform: "none",
                    "&:hover": { bgcolor: "#00a040" },
                  }}
                >
                  Editar
                </Button>
              )}
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};
