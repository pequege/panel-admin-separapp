import { useState, useRef } from "react";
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slider,
} from "@mui/material";
import { ArrowBack, PhotoCamera, Close } from "@mui/icons-material";
import Cropper from "react-easy-crop";
import { auth, db } from "../../../config/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export const CrearUsuario = ({ colors = {}, onBack = () => {} }) => {
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    dni: "",
    nick: "",
    email: "",
    password: "",
    rol: "vecino",
    imagen: null,
  });

  const [previewImage, setPreviewImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [openCropDialog, setOpenCropDialog] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [tempImageFile, setTempImageFile] = useState(null);
  const [imageError, setImageError] = useState("");
  const fileInputRef = useRef(null);

  const ACCEPTED_FORMATS = ["image/jpeg", "image/png", "image/webp"];

  const defaultColors = {
    cardBg: "#1e1e2e",
    textPrimary: "#e0e0e0",
    textActive: "#ffffff",
    activeAction: "#00b54a",
    inputBg: "#2d2d3d",
    borderColor: "rgba(255, 255, 255, 0.1)",
    ...colors,
  };

  // Función para validar tipo de archivo
  const isValidImageFormat = (file) => {
    return ACCEPTED_FORMATS.includes(file.type);
  };

  // Función para procesar imagen recortada a WEBP 512x512
  const processImage = async (imageSrc, areaPixels) => {
    return new Promise((resolve) => {
      const image = new Image();
      image.addEventListener("load", () => {
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext("2d");

        // Dibujar imagen recortada
        ctx.drawImage(
          image,
          areaPixels.x,
          areaPixels.y,
          areaPixels.width,
          areaPixels.height,
          0,
          0,
          512,
          512
        );

        // Convertir a WEBP con quality 0.8
        canvas.toBlob(
          (blob) => {
            resolve(blob);
          },
          "image/webp",
          0.8
        );
      });
      image.src = imageSrc;
    });
  };

  // Función para convertir blob a base64
  const blobToBase64 = (blob) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  };

  // Manejar selección de archivo
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImageError("");

    if (!file) return;

    if (!isValidImageFormat(file)) {
      setImageError("Formato no válido. Usa JPG, JPEG, PNG o WEBP");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setTempImageFile(reader.result);
      setOpenCropDialog(true);
    };
    reader.readAsDataURL(file);
  };

  // Manejar actualización de área recortada
  const handleCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  // Confirmar crop y procesar imagen
  const handleCropConfirm = async () => {
    try {
      const processedBlob = await processImage(tempImageFile, croppedAreaPixels);
      const base64Image = await blobToBase64(processedBlob);

      setFormData({
        ...formData,
        imagen: processedBlob,
      });
      setPreviewImage(base64Image);
      setOpenCropDialog(false);
      setTempImageFile(null);
    } catch (error) {
      console.error("Error procesando imagen:", error);
      setImageError("Error al procesar la imagen");
    }
  };

  // Cancelar crop
  const handleCropCancel = () => {
    setOpenCropDialog(false);
    setTempImageFile(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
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

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre es obligatorio";
    }
    if (!formData.apellido.trim()) {
      newErrors.apellido = "El apellido es obligatorio";
    }
    if (!formData.email.trim()) {
      newErrors.email = "El email es obligatorio";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email inválido";
    }
    if (!formData.password.trim()) {
      newErrors.password = "La contraseña es obligatoria";
    } else if (formData.password.length < 6) {
      newErrors.password = "La contraseña debe tener al menos 6 caracteres";
    }
    if (!formData.rol) {
      newErrors.rol = "El rol es obligatorio";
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
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password,
      );

      const uid = userCredential.user.uid;

      const usuarioData = {
        uid,
        nombre: formData.nombre,
        apellido: formData.apellido,
        dni: formData.dni || null,
        nick: formData.nick || null,
        email: formData.email,
        rol: formData.rol || "vecino",
        imagen: previewImage || null,
        activo: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await setDoc(doc(db, "usuarios", uid), usuarioData);
      setSuccessMessage("Usuario creado exitosamente");

      setTimeout(() => {
        setFormData({
          nombre: "",
          apellido: "",
          dni: "",
          nick: "",
          email: "",
          password: "",
          rol: "vecino",
          imagen: null,
        });
        setPreviewImage(null);
        setSuccessMessage("");
        onBack();
      }, 2000);
    } catch (error) {
      console.error("Error al crear usuario:", error);
      if (error.code === "auth/email-already-in-use") {
        setSuccessMessage("El correo ya está registrado.");
      } else if (error.code === "auth/invalid-email") {
        setSuccessMessage("El correo electrónico no es válido.");
      } else {
        setSuccessMessage("Error al crear el usuario. Intenta de nuevo.");
      }
    }
  };

  return (
    <Box sx={{ maxWidth: 600, mx: "auto", p: 3, bgcolor: colors.tableBg }}>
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
          Registrar nuevo usuario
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
        {/* Sección de imagen de perfil */}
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
              👤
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
              ref={fileInputRef}
              id="image-input"
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleImageChange}
              style={{ display: "none" }}
            />
          </Box>
          <Typography variant="caption" sx={{ color: defaultColors.textPrimary }}>
            Opcional: Hacer clic para añadir foto de perfil
          </Typography>
          <Typography variant="caption" sx={{ color: defaultColors.textPrimary, fontSize: "0.75rem", mt: 1 }}>
            Formatos: JPG, JPEG, PNG, WEBP (Relación 1:1)
          </Typography>
          {imageError && (
            <Typography variant="caption" sx={{ color: "#f44336", mt: 1 }}>
              {imageError}
            </Typography>
          )}
        </Box>

        {/* Campos del formulario */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {/* Nombre */}
          <TextField
            fullWidth
            name="nombre"
            label="Nombre"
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

          {/* Apellido */}
          <TextField
            fullWidth
            name="apellido"
            label="Apellido"
            value={formData.apellido}
            onChange={handleInputChange}
            error={!!errors.apellido}
            helperText={errors.apellido}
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

          {/* DNI (Opcional) */}
          <TextField
            fullWidth
            name="dni"
            label="DNI"
            value={formData.dni}
            onChange={handleInputChange}
            error={!!errors.dni}
            helperText={errors.dni || "Opcional"}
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

          {/* Nick (Opcional) */}
          <TextField
            fullWidth
            name="nick"
            label="Nick o nombre de usuario"
            value={formData.nick}
            onChange={handleInputChange}
            error={!!errors.nick}
            helperText={errors.nick || "Opcional"}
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

          {/* Email */}
          <TextField
            fullWidth
            name="email"
            label="Correo Electrónico"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            error={!!errors.email}
            helperText={errors.email}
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

          {/* Contraseña */}
          <TextField
            fullWidth
            name="password"
            label="Contraseña"
            type="password"
            value={formData.password}
            onChange={handleInputChange}
            error={!!errors.password}
            helperText={errors.password}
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

          {/* Rol */}
          <FormControl fullWidth required error={!!errors.rol}>
            <InputLabel
              sx={{
                color: defaultColors.textPrimary,
                "&.Mui-focused": {
                  color: defaultColors.activeAction,
                },
              }}
            >
              Rol
            </InputLabel>
            <Select
              name="rol"
              value={formData.rol}
              onChange={handleInputChange}
              label="Rol"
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
              <MenuItem value="vecino">Vecino</MenuItem>
              <MenuItem value="manzanero">Manzanero</MenuItem>
              <MenuItem value="promotor">Promotor</MenuItem>
            </Select>
            {errors.rol && (
              <Typography variant="caption" sx={{ color: "#f44336", mt: 0.5 }}>
                {errors.rol}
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
          ✓ Crear
        </Button>
      </Box>

      {/* Modal de edición de imagen con react-easy-crop */}
      <Dialog
        open={openCropDialog}
        onClose={handleCropCancel}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: defaultColors.cardBg,
            backgroundImage: "none",
          },
        }}
      >
        <DialogTitle
          sx={{
            color: defaultColors.textActive,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            bgcolor: defaultColors.inputBg,
            borderBottom: `1px solid ${defaultColors.borderColor}`,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Editar imagen de perfil
          </Typography>
          <IconButton
            onClick={handleCropCancel}
            size="small"
            sx={{ color: defaultColors.textPrimary }}
          >
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 2, bgcolor: defaultColors.inputBg }}>
          {tempImageFile && (
            <Box sx={{ mt: 2 }}>
              <Box
                sx={{
                  position: "relative",
                  width: "100%",
                  height: 400,
                  bgcolor: "#000",
                  borderRadius: 1,
                  overflow: "hidden",
                }}
              >
                <Cropper
                  image={tempImageFile}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={true}
                  onCropChange={setCrop}
                  onCropComplete={handleCropComplete}
                  onZoomChange={setZoom}
                />
              </Box>

              {/* Control de zoom */}
              <Box sx={{ mt: 3, mb: 2 }}>
                <Typography
                  variant="caption"
                  sx={{ color: defaultColors.textPrimary, display: "block", mb: 1 }}
                >
                  Zoom: {Math.round(zoom * 100)}%
                </Typography>
                <Slider
                  value={zoom}
                  onChange={(e, newZoom) => setZoom(newZoom)}
                  min={1}
                  max={3}
                  step={0.1}
                  valueLabelDisplay="auto"
                  sx={{
                    color: defaultColors.activeAction,
                    "& .MuiSlider-thumb": {
                      backgroundColor: defaultColors.activeAction,
                    },
                  }}
                />
              </Box>

              {/* Información */}
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: defaultColors.textPrimary,
                    fontSize: "0.75rem",
                  }}
                >
                  ✓ Imagen se guardará como: 512x512px, WEBP, quality 0.8
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            bgcolor: defaultColors.inputBg,
            borderTop: `1px solid ${defaultColors.borderColor}`,
            p: 2,
            gap: 1,
          }}
        >
          <Button
            onClick={handleCropCancel}
            sx={{
              color: defaultColors.textPrimary,
              borderColor: defaultColors.borderColor,
              "&:hover": {
                bgcolor: "rgba(255, 255, 255, 0.05)",
              },
            }}
            variant="outlined"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleCropConfirm}
            variant="contained"
            sx={{
              bgcolor: defaultColors.activeAction,
              color: "#fff",
              "&:hover": { bgcolor: "#00a040" },
            }}
          >
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
