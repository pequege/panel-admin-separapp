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
  Card,
  CardContent,
  Divider,
} from "@mui/material";
import { ArrowBack, Save, Cancel, Delete, Add } from "@mui/icons-material";
import { createDocument } from "../../../helpers/firestoreHelper";

export const CrearMaterialEducativo = ({ colors = {}, onBack = () => {} }) => {
  const [formData, setFormData] = useState({
    titulo: "",
    descripcion: "",
    tipo: "video",
    url: "",
    puntos: 0,
    preguntas: [
      {
        pregunta: "",
        opciones: ["", "", "", ""],
        correcta: 0,
      },
    ],
  });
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
    deleteIcon: "#ff6b6b",
    tableCard: "#252535",
    ...colors,
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "puntos" ? Number(value) : value,
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const handlePreguntaChange = (index, field, value) => {
    const preguntas = [...formData.preguntas];
    preguntas[index] = {
      ...preguntas[index],
      [field]: value,
    };
    setFormData({ ...formData, preguntas });
  };

  const handleOpcionChange = (preguntaIndex, opcionIndex, value) => {
    const preguntas = [...formData.preguntas];
    const opciones = [...preguntas[preguntaIndex].opciones];
    opciones[opcionIndex] = value;
    preguntas[preguntaIndex].opciones = opciones;
    setFormData({ ...formData, preguntas });
  };

  const handleDeletePregunta = (index) => {
    if (formData.preguntas.length > 1) {
      const preguntas = formData.preguntas.filter((_, i) => i !== index);
      setFormData({ ...formData, preguntas });
    }
  };

  const handleAgregarPregunta = () => {
    const preguntas = formData.preguntas || [];
    preguntas.push({
      pregunta: "",
      opciones: ["", "", "", ""],
      correcta: 0,
    });
    setFormData({ ...formData, preguntas });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.titulo?.trim()) newErrors.titulo = "El título es requerido";
    if (!formData.tipo) newErrors.tipo = "El tipo de material es requerido";
    if (!formData.url?.trim()) newErrors.url = "La URL es requerida";
    if (formData.puntos === undefined || formData.puntos === null || formData.puntos < 0) {
      newErrors.puntos = "Los puntos son requeridos y deben ser positivos";
    }

    // Validar preguntas
    if (!formData.preguntas || formData.preguntas.length === 0) {
      newErrors.preguntas = "Debe agregar al menos una pregunta";
    } else {
      formData.preguntas.forEach((pregunta, index) => {
        if (!pregunta.pregunta?.trim()) {
          newErrors[`pregunta_${index}`] = "La pregunta es requerida";
        }
        if (
          !pregunta.opciones ||
          pregunta.opciones.some((opt) => !opt?.trim())
        ) {
          newErrors[`opciones_${index}`] = "Todas las opciones son requeridas";
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const newData = {
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        tipo: formData.tipo,
        url: formData.url,
        puntos: Number(formData.puntos),
        preguntas: formData.preguntas,
        createdAt: new Date().toISOString(),
      };

      await createDocument("materialesEducativos", newData);
      setSuccessMessage("Material creado correctamente");

      setTimeout(() => {
        setSuccessMessage("");
        onBack();
      }, 2000);
    } catch (error) {
      console.error("Error al crear material:", error);
      setErrors({ submit: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    onBack();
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
    "& .MuiInputLabel-root": {
      color: defaultColors.textPrimary,
    },
  };

  return (
    <Box sx={{ maxWidth: "700px", mx: "auto" }}>
      {/* Header con botón de volver */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 3, gap: 2 }}>
        <IconButton
          onClick={handleCancel}
          sx={{
            color: defaultColors.textPrimary,
            "&:hover": { color: defaultColors.textActive, bgcolor: defaultColors.inputBg },
          }}
        >
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" sx={{ color: defaultColors.textActive, fontWeight: 700 }}>
          Crear Material Educativo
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

      {errors.preguntas && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errors.preguntas}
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
          {/* Título */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Título"
              name="titulo"
              value={formData.titulo}
              onChange={handleInputChange}
              error={!!errors.titulo}
              helperText={errors.titulo}
              sx={textFieldProps}
            />
          </Grid>

          {/* Descripción */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Descripción"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleInputChange}
              multiline
              rows={3}
              sx={textFieldProps}
            />
          </Grid>

          {/* Tipo */}
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel
                sx={{
                  color: defaultColors.textPrimary,
                  "&.Mui-focused": {
                    color: defaultColors.activeAction,
                  },
                }}
              >
                Tipo de Material
              </InputLabel>
              <Select
                name="tipo"
                value={formData.tipo}
                onChange={handleInputChange}
                label="Tipo de Material"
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
                }}
                error={!!errors.tipo}
              >
                <MenuItem value="video">Video</MenuItem>
                <MenuItem value="lectura">Lectura</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* URL */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="URL"
              name="url"
              value={formData.url}
              onChange={handleInputChange}
              error={!!errors.url}
              helperText={errors.url}
              sx={textFieldProps}
            />
          </Grid>

          {/* Puntos */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Puntos"
              name="puntos"
              type="number"
              value={formData.puntos}
              onChange={handleInputChange}
              error={!!errors.puntos}
              helperText={errors.puntos}
              sx={textFieldProps}
            />
          </Grid>

          {/* Divider */}
          <Grid item xs={12}>
            <Divider sx={{ borderColor: defaultColors.borderColor, my: 2 }} />
            <Typography variant="h6" sx={{ color: defaultColors.textActive, fontWeight: 700, mb: 2 }}>
              Preguntas de Validación
            </Typography>
          </Grid>

          {/* Preguntas */}
          {formData.preguntas.map((pregunta, preguntaIndex) => (
            <Grid item xs={12} key={preguntaIndex}>
              <Card
                sx={{
                  bgcolor: defaultColors.inputBg,
                  borderColor: defaultColors.borderColor,
                  border: `1px solid ${defaultColors.borderColor}`,
                }}
              >
                <CardContent>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "start", mb: 2 }}>
                    <Typography sx={{ color: defaultColors.textActive, fontWeight: 600 }}>
                      Pregunta {preguntaIndex + 1}
                    </Typography>
                    {formData.preguntas.length > 1 && (
                      <IconButton
                        size="small"
                        onClick={() => handleDeletePregunta(preguntaIndex)}
                        sx={{ color: defaultColors.deleteIcon }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    )}
                  </Box>

                  {/* Texto de la pregunta */}
                  <TextField
                    fullWidth
                    label="Pregunta"
                    value={pregunta.pregunta}
                    onChange={(e) => handlePreguntaChange(preguntaIndex, "pregunta", e.target.value)}
                    error={!!errors[`pregunta_${preguntaIndex}`]}
                    helperText={errors[`pregunta_${preguntaIndex}`]}
                    multiline
                    rows={2}
                    sx={{
                      mb: 2,
                      ...textFieldProps,
                    }}
                  />

                  {/* Opciones */}
                  <Typography sx={{ color: defaultColors.textPrimary, fontSize: "0.9rem", mb: 1 }}>
                    Opciones (marcar la correcta)
                  </Typography>
                  {[0, 1, 2, 3].map((opcionIndex) => (
                    <Box key={opcionIndex} sx={{ display: "flex", gap: 1, mb: 1, alignItems: "center" }}>
                      <input
                        type="radio"
                        name={`correcta_${preguntaIndex}`}
                        checked={pregunta.correcta === opcionIndex}
                        onChange={() => handlePreguntaChange(preguntaIndex, "correcta", opcionIndex)}
                        style={{ cursor: "pointer" }}
                      />
                      <TextField
                        fullWidth
                        size="small"
                        placeholder={`Opción ${opcionIndex + 1}`}
                        value={pregunta.opciones[opcionIndex]}
                        onChange={(e) => handleOpcionChange(preguntaIndex, opcionIndex, e.target.value)}
                        error={!!errors[`opciones_${preguntaIndex}`]}
                        sx={textFieldProps}
                      />
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          ))}

          {/* Botón para agregar pregunta */}
          <Grid item xs={12}>
            <Button
              startIcon={<Add />}
              onClick={handleAgregarPregunta}
              variant="outlined"
              fullWidth
              sx={{
                color: defaultColors.activeAction,
                borderColor: defaultColors.activeAction,
                textTransform: "none",
                "&:hover": {
                  bgcolor: defaultColors.activeAction + "20",
                },
              }}
            >
              Agregar Pregunta
            </Button>
          </Grid>

          {/* Botones de acción */}
          <Grid item xs={12} sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
            <Button
              startIcon={<Cancel />}
              onClick={handleCancel}
              variant="outlined"
              sx={{
                color: defaultColors.textPrimary,
                borderColor: defaultColors.borderColor,
                textTransform: "none",
              }}
            >
              Cancelar
            </Button>
            <Button
              startIcon={<Save />}
              onClick={handleSave}
              variant="contained"
              disabled={loading}
              sx={{
                bgcolor: defaultColors.activeAction,
                color: defaultColors.textActive,
                textTransform: "none",
                "&:hover": { bgcolor: "#00b54a" },
              }}
            >
              {loading ? "Creando..." : "Crear Material"}
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};
