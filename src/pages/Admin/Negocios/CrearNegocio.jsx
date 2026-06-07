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
} from "@mui/material";
import { ArrowBack, PhotoCamera } from "@mui/icons-material";
import { createDocument } from "../../../helpers/firestoreHelper";

export const CrearNegocio = ({ colors = {}, onBack = () => {} }) => {
  const [formData, setFormData] = useState({
    nombre: "",
    linkRedSocial: "",
    direccion: "",
    categoria: "",
    logo: null,
  });

  const [previewImage, setPreviewImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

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
      setFormData({
        ...formData,
        logo: file,
      });
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre del negocio es obligatorio";
    }
    if (!formData.linkRedSocial.trim()) {
      newErrors.linkRedSocial = "El link de red social es obligatorio";
    } else {
      try {
        new URL(formData.linkRedSocial);
      } catch {
        newErrors.linkRedSocial = "El link debe ser una URL válida";
      }
    }
    if (!formData.categoria) {
      newErrors.categoria = "La categoría es obligatoria";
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
      // Preparar datos del negocio
      const negocioData = {
        nombre: formData.nombre,
        linkRedSocial: formData.linkRedSocial,
        direccion: formData.direccion || null,
        categoria: formData.categoria,
        logo: previewImage || null,
        activo: true,
        fechaCreacion: new Date(),
      };

      // Crear documento en Firestore
      await createDocument("negocios", negocioData);
      
      setSuccessMessage("Negocio creado exitosamente");

      // Reiniciar formulario
      setTimeout(() => {
        setFormData({
          nombre: "",
          linkRedSocial: "",
          direccion: "",
          categoria: "",
          logo: null,
        });
        setPreviewImage(null);
        setSuccessMessage("");
        onBack();
      }, 2000);
    } catch (error) {
      console.error("Error al crear negocio:", error);
      setSuccessMessage("Error al crear el negocio. Intenta de nuevo.");
    }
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
          Registrar nuevo negocio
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
        {/* Sección de logo */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            mb: 4,
          }}
        >
          <Box sx={{ position: "relative", mb: 2 }}>
            <Avatar
              src={previewImage}
              sx={{
                width: 120,
                height: 120,
                bgcolor: defaultColors.inputBg,
                color: defaultColors.textPrimary,
                fontSize: "3rem",
              }}
            >
              🏪
            </Avatar>
            <label htmlFor="image-input">
              <Box
                component="span"
                sx={{
                  position: "absolute",
                  bottom: 0,
                  right: 0,
                  bgcolor: defaultColors.activeAction,
                  borderRadius: "50%",
                  p: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  "&:hover": { bgcolor: "#00a040" },
                }}
              >
                <PhotoCamera sx={{ color: "#fff", fontSize: "1.2rem" }} />
              </Box>
            </label>
            <input
              id="image-input"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: "none" }}
            />
          </Box>
          <Typography variant="caption" sx={{ color: defaultColors.textPrimary }}>
            Opcional: Hacer clic para añadir logo del negocio
          </Typography>
        </Box>

        {/* Campos del formulario */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {/* Nombre de Negocio */}
          <TextField
            fullWidth
            name="nombre"
            label="Nombre de Negocio"
            value={formData.nombre}
            onChange={handleInputChange}
            error={!!errors.nombre}
            helperText={errors.nombre}
            required
            sx={{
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

          {/* Link Red Social */}
          <TextField
            fullWidth
            name="linkRedSocial"
            label="Link Red Social (Instagram, Facebook, etc.)"
            type="url"
            value={formData.linkRedSocial}
            onChange={handleInputChange}
            error={!!errors.linkRedSocial}
            helperText={errors.linkRedSocial || "Ej: https://instagram.com/tunegocio"}
            required
            sx={{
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

          {/* Dirección Física (Opcional) */}
          <TextField
            fullWidth
            name="direccion"
            label="Dirección Física"
            value={formData.direccion}
            onChange={handleInputChange}
            error={!!errors.direccion}
            helperText={errors.direccion || "Opcional"}
            sx={{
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

          {/* Categoría */}
          <FormControl fullWidth required error={!!errors.categoria}>
            <InputLabel
              sx={{
                color: defaultColors.textPrimary,
                "&.Mui-focused": {
                  color: defaultColors.activeAction,
                },
              }}
            >
              Categoría
            </InputLabel>
            <Select
              name="categoria"
              value={formData.categoria}
              onChange={handleInputChange}
              label="Categoría"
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
              {CATEGORIAS.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </Select>
            {errors.categoria && (
              <Typography variant="caption" sx={{ color: "#f44336", mt: 0.5 }}>
                {errors.categoria}
              </Typography>
            )}
          </FormControl>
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
          ✓ Crear Negocio
        </Button>
      </Box>
    </Box>
  );
};
