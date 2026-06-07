import {
  Avatar,
  Button,
  CssBaseline,
  TextField,
  Link,
  Grid,
  Box,
  Typography,
  Container,
  Paper,
  Divider,
  ThemeProvider,
  createTheme,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
} from "@mui/material";
import {
  Google as GoogleIcon,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";

import { useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { auth, provider, db } from "../config/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

// 1. Definimos un tema personalizado para Separapp (Tonos verdes/eco-friendly)
const ecoTheme = createTheme({
  palette: {
    primary: {
      main: "#2e7d32", // Verde oscuro
      light: "#4caf50",
      dark: "#1b5e20",
    },
    secondary: {
      main: "#81c784", // Verde claro
    },
    background: {
      default: "#f1f8e9", // Fondo ligeramente verdoso/crema
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h5: {
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12, // Bordes más redondeados para un look moderno
  },
});

export default function Auth({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Estados para los campos de texto
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Manejador para el login con Google (Social Login)
  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await signInWithPopup(auth, provider);
      console.log("Usuario autenticado:", result.user);
      
      // Obtener rol del usuario desde Firestore
      const userDoc = await getDoc(doc(db, "usuarios", result.user.uid));
      const userData = userDoc.data();
      const userRole = userData?.rol || "vecino"; // Por defecto "vecino" si no tiene rol
      
      if (onAuthSuccess) {
        onAuthSuccess(result.user, userRole);
      }
    } catch (error) {
      setError(error.message);
      console.error("Error con Google:", error);
    } finally {
      setLoading(false);
    }
  };

  // Manejador para el login/registro con Email y Contraseña
  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    // Validaciones básicas
    if (!email || !password) {
      setError("Por favor completa todos los campos");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        const result = await signInWithEmailAndPassword(auth, email, password);
        console.log("Sesión iniciada:", result.user);
        
        // Obtener rol del usuario desde Firestore
        const userDoc = await getDoc(doc(db, "usuarios", result.user.uid));
        const userData = userDoc.data();
        const userRole = userData?.rol || "vecino"; // Por defecto "vecino" si no tiene rol
        
        if (onAuthSuccess) {
          onAuthSuccess(result.user, userRole);
        }
      } else {
        const result = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
        console.log("Usuario registrado:", result.user);
        
        // Crear documento del usuario en Firestore con rol "vecino"
        const uid = result.user.uid;
        const usuarioData = {
          uid,
          email: result.user.email,
          rol: "vecino", // Asignar rol de vecino automáticamente
          nombre: "",
          apellido: "",
          dni: null,
          nick: null,
          imagen: null,
          activo: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        await setDoc(doc(db, "usuarios", uid), usuarioData);
        console.log("Documento de usuario creado en Firestore");
        
        if (onAuthSuccess) {
          onAuthSuccess(result.user, "vecino");
        }
      }
    } catch (error) {
      // Mensajes de error amigables
      if (error.code === "auth/email-already-in-use") {
        setError("Este correo ya está registrado");
      } else if (error.code === "auth/invalid-email") {
        setError("Correo electrónico inválido");
      } else if (error.code === "auth/user-not-found") {
        setError("Usuario no encontrado");
      } else if (error.code === "auth/wrong-password") {
        setError("Contraseña incorrecta");
      } else {
        setError(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={ecoTheme}>
      <Container component="main" maxWidth="xs">
        <CssBaseline />
        <Box
          sx={{
            marginTop: 8,
            marginBottom: 8,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            minHeight: "80vh",
            justifyContent: "center",
          }}
        >
          {/* Contenedor principal estilo Tarjeta */}
          <Paper
            elevation={4}
            sx={{
              p: 4,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: "100%",
            }}
          >
            <Avatar
              sx={{ m: 1, bgcolor: "primary.main", width: 56, height: 56 }}
            />
            <Typography
              component="h1"
              variant="h5"
              color="primary.dark"
              gutterBottom
            >
              Separapp Admin
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 3, textAlign: "center" }}
            >
              {isLogin
                ? "Ingresa al panel de administración"
                : "Crea tu cuenta de administrador"}
            </Typography>

            {/* Mostrar errores */}
            {error && (
              <Alert severity="error" sx={{ width: "100%", mb: 2 }}>
                {error}
              </Alert>
            )}

            {/* Botón de Social Login */}
            <Button
              fullWidth
              variant="outlined"
              color="inherit"
              startIcon={<GoogleIcon sx={{ color: "#DB4437" }} />}
              onClick={handleGoogleLogin}
              disabled={loading}
              sx={{
                mb: 2,
                py: 1.2,
                borderColor: "grey.400",
                textTransform: "none",
                fontWeight: "bold",
              }}
            >
              {loading ? <CircularProgress size={24} /> : "Continuar con Google"}
            </Button>

            <Divider sx={{ width: "100%", mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                O {isLogin ? "inicia sesión" : "regístrate"} con email
              </Typography>
            </Divider>

            {/* Formulario tradicional */}
            <Box
              component="form"
              onSubmit={handleSubmit}
              sx={{ mt: 1, width: "100%" }}
            >
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Correo Electrónico"
                name="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Contraseña"
                type={showPassword ? "text" : "password"}
                id="password"
                autoComplete={isLogin ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{ mt: 3, mb: 2, py: 1.5, fontWeight: "bold" }}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ color: "white" }} />
                ) : isLogin ? (
                  "Ingresar"
                ) : (
                  "Crear Cuenta"
                )}
              </Button>

              <Grid container justifyContent="flex-end">
                <Grid item>
                  <Link
                    href="#"
                    variant="body2"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsLogin(!isLogin);
                    }}
                    sx={{
                      color: "primary.main",
                      fontWeight: 500,
                      textDecoration: "none",
                    }}
                  >
                    {isLogin
                      ? "¿No tienes cuenta? Regístrate aquí"
                      : "¿Ya tienes cuenta? Inicia sesión"}
                  </Link>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Box>
      </Container>
    </ThemeProvider>
  );
}
