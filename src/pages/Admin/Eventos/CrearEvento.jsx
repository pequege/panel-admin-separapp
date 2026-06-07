import { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  IconButton,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { createDocument } from "../../../helpers/firestoreHelper";

const DIAS_SEMANA = [
  { valor: "lunes", label: "Lunes" },
  { valor: "martes", label: "Martes" },
  { valor: "miercoles", label: "Miércoles" },
  { valor: "jueves", label: "Jueves" },
  { valor: "viernes", label: "Viernes" },
  { valor: "sabado", label: "Sábado" },
  { valor: "domingo", label: "Domingo" },
];

const TODOS_LOS_DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];

export const CrearEvento = ({ colors = {}, onBack = () => {} }) => {
  const [formData, setFormData] = useState({
    titulo: "",
    descripcion: "",
    ubicacion: "",
    fechaInicio: "",
    horaInicio: "",
    duracion: "",
    puntos: "",
    tipoEvento: "evento-comun",
    diasSemana: [],
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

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
    
    if (name === "tipoEvento") {
      setFormData((prev) => {
        const newData = {
          ...prev,
          [name]: value,
        };

        // Si es punto verde, aplicar las restricciones
        if (value === "punto-verde") {
          newData.diasSemana = TODOS_LOS_DIAS;
          newData.fechaInicio = "";
          newData.horaInicio = "";
          newData.duracion = "1440"; // 24 horas en minutos
          newData.puntos = "0";
        } else {
          // Para otros eventos, limpiar los puntos si es ecocanje
          if (value === "ecocanje") {
            newData.puntos = "0";
          }
        }

        return newData;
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

    if (!formData.titulo.trim()) {
      newErrors.titulo = "El título es obligatorio";
    }
    if (!formData.descripcion.trim()) {
      newErrors.descripcion = "La descripción es obligatoria";
    }
    if (!formData.ubicacion.trim()) {
      newErrors.ubicacion = "La ubicación es obligatoria";
    }

    // Validaciones solo si no es punto verde
    if (formData.tipoEvento !== "punto-verde") {
      if (!formData.fechaInicio.trim()) {
        newErrors.fechaInicio = "La fecha de inicio es obligatoria";
      }
      if (!formData.horaInicio.trim()) {
        newErrors.horaInicio = "La hora de inicio es obligatoria";
      }
    }

    if (!formData.duracion.trim()) {
      newErrors.duracion = "La duración es obligatoria";
    } else if (isNaN(formData.duracion) || Number(formData.duracion) <= 0) {
      newErrors.duracion = "La duración debe ser un número positivo";
    }

    // Validar puntos solo si es evento común
    if (formData.tipoEvento === "evento-comun") {
      if (!formData.puntos.trim()) {
        newErrors.puntos = "Los puntos son obligatorios";
      } else if (isNaN(formData.puntos) || Number(formData.puntos) < 0) {
        newErrors.puntos = "Los puntos deben ser un número no negativo";
      }
    }

    // Validar que al menos un día esté seleccionado
    if (!formData.diasSemana || formData.diasSemana.length === 0) {
      newErrors.diasSemana = "Debe seleccionar al menos un día de la semana";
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
      // Preparar datos del evento
      const eventoData = {
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        ubicacion: formData.ubicacion,
        fechaInicio: formData.tipoEvento === "punto-verde" ? null : formData.fechaInicio,
        horaInicio: formData.tipoEvento === "punto-verde" ? null : formData.horaInicio,
        duracion: Number(formData.duracion),
        puntos: formData.tipoEvento === "evento-comun" ? Number(formData.puntos) : 0,
        tipoEvento: formData.tipoEvento,
        diasSemana: formData.diasSemana,
        activo: true,
        fechaCreacion: new Date().toISOString(),
      };

      // Crear documento en Firestore
      await createDocument("eventos", eventoData);

      setSuccessMessage("Evento creado exitosamente");

      // Reiniciar formulario
      setTimeout(() => {
        setFormData({
          titulo: "",
          descripcion: "",
          ubicacion: "",
          fechaInicio: "",
          horaInicio: "",
          duracion: "",
          puntos: "",
          tipoEvento: "evento-comun",
          diasSemana: [],
        });
        setSuccessMessage("");
        onBack();
      }, 2000);
    } catch (error) {
      console.error("Error al crear evento:", error);
      setSuccessMessage("Error al crear el evento. Intenta de nuevo.");
    }
  };

  const textFieldProps = {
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
  };

  const labelProps = {
    sx: {
      color: defaultColors.textPrimary,
      "&.Mui-focused": {
        color: defaultColors.activeAction,
      },
    },
  };

  return (
    <Box sx={{ maxWidth: 600, mx: "auto", p: 3 }}>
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
          Crear nuevo evento
        </Typography>
      </Box>

      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }}>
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
        {/* Campos del formulario */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {/* Tipo de Evento */}
          <FormControl fullWidth>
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
              value={formData.tipoEvento}
              onChange={handleInputChange}
              label="Tipo de Evento"
              required
              sx={{
                color: defaultColors.textPrimary,
                bgcolor: defaultColors.inputBg,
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

          {/* Título */}
          <TextField
            fullWidth
            name="titulo"
            label="Título"
            value={formData.titulo}
            onChange={handleInputChange}
            error={!!errors.titulo}
            helperText={errors.titulo}
            required
            sx={textFieldProps}
            InputLabelProps={labelProps}
          />

          {/* Descripción */}
          <TextField
            fullWidth
            name="descripcion"
            label="Descripción"
            value={formData.descripcion}
            onChange={handleInputChange}
            error={!!errors.descripcion}
            helperText={errors.descripcion}
            required
            multiline
            rows={4}
            sx={textFieldProps}
            InputLabelProps={labelProps}
          />

          {/* Ubicación */}
          <TextField
            fullWidth
            name="ubicacion"
            label="Ubicación"
            value={formData.ubicacion}
            onChange={handleInputChange}
            error={!!errors.ubicacion}
            helperText={errors.ubicacion}
            required
            sx={textFieldProps}
            InputLabelProps={labelProps}
          />

          {/* Fecha de Inicio - Solo para eventos que no sean punto verde */}
          {formData.tipoEvento !== "punto-verde" && (
            <TextField
              fullWidth
              name="fechaInicio"
              label="Fecha de Inicio"
              type="date"
              value={formData.fechaInicio}
              onChange={handleInputChange}
              error={!!errors.fechaInicio}
              helperText={errors.fechaInicio}
              required
              InputLabelProps={{
                shrink: true,
                ...labelProps,
              }}
              sx={textFieldProps}
            />
          )}

          {/* Punto Verde Info */}
          {formData.tipoEvento === "punto-verde" && (
            <Alert severity="info">
              Punto Verde está disponible 24/7 los 365 días del año. Los días de la semana estarán preseleccionados automáticamente.
            </Alert>
          )}

          {/* Hora de Inicio - Solo para eventos que no sean punto verde */}
          {formData.tipoEvento !== "punto-verde" && (
            <TextField
              fullWidth
              name="horaInicio"
              label="Hora de Inicio"
              type="time"
              value={formData.horaInicio}
              onChange={handleInputChange}
              error={!!errors.horaInicio}
              helperText={errors.horaInicio}
              required
              InputLabelProps={{
                shrink: true,
                ...labelProps,
              }}
              sx={textFieldProps}
            />
          )}

          {/* Duración (en minutos) */}
          <TextField
            fullWidth
            name="duracion"
            label={formData.tipoEvento === "punto-verde" ? "Duración (minutos)" : "Duración (minutos)"}
            type="number"
            value={formData.duracion}
            onChange={handleInputChange}
            error={!!errors.duracion}
            helperText={errors.duracion || (formData.tipoEvento === "punto-verde" ? "Preestablecido: 1440 minutos (24 horas)" : "")}
            required
            disabled={formData.tipoEvento === "punto-verde"}
            inputProps={{
              min: "1",
              step: "1",
            }}
            sx={textFieldProps}
            InputLabelProps={labelProps}
          />

          {/* Puntos - Solo para evento común */}
          {formData.tipoEvento === "evento-comun" && (
            <TextField
              fullWidth
              name="puntos"
              label="Puntos"
              type="number"
              value={formData.puntos}
              onChange={handleInputChange}
              error={!!errors.puntos}
              helperText={errors.puntos}
              required
              inputProps={{
                min: "0",
                step: "1",
              }}
              sx={textFieldProps}
              InputLabelProps={labelProps}
            />
          )}

          {/* Días de la Semana */}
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
                bgcolor: defaultColors.inputBg,
                p: 2,
                borderRadius: 1,
                border: `1px solid ${errors.diasSemana ? "#f44336" : defaultColors.borderColor}`,
              }}
            >
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                {DIAS_SEMANA.map((dia) => (
                  <FormControlLabel
                    key={dia.valor}
                    control={
                      <Checkbox
                        checked={formData.diasSemana?.includes(dia.valor) || false}
                        onChange={() => handleDiaChange(dia.valor)}
                        disabled={formData.tipoEvento === "punto-verde"}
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
        </Box>

        {/* Botón Crear */}
        <Button
          type="submit"
          fullWidth
          variant="contained"
          sx={{
            bgcolor: defaultColors.activeAction,
            color: "#fff",
            fontWeight: 700,
            py: 1.5,
            mt: 4,
            borderRadius: 2,
            textTransform: "none",
            fontSize: "1rem",
            "&:hover": { bgcolor: "#00a040" },
          }}
        >
          ✓ Crear Evento
        </Button>
      </Box>
    </Box>
  );
};
