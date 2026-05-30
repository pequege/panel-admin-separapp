# Ejemplos de Implementación - Firebase CRUD Hooks

Este archivo contiene ejemplos prácticos de cómo usar los hooks personalizados (`useFirestoreCollection` y `useFormCrud`) en tus componentes.

## 1. Ejemplo: Componente Eventos

```javascript
import { useState } from 'react';
import { Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Dialog, TextField, Select, MenuItem } from '@mui/material';
import { useFirestoreCollection, useFormCrud } from '../helpers/firebaseHooks';

export function Eventos({ colors }) {
  const { data: eventos, loading, error, create, remove, update } = useFirestoreCollection('eventos');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedEvento, setSelectedEvento] = useState(null);

  const validarEvento = (data) => {
    const errors = {};
    if (!data.nombre?.trim()) errors.nombre = 'El nombre es obligatorio';
    if (!data.fecha) errors.fecha = 'La fecha es obligatoria';
    if (!data.ubicacion?.trim()) errors.ubicacion = 'La ubicación es obligatoria';
    return errors;
  };

  const handleCreateEvento = async (formData) => {
    await create({
      nombre: formData.nombre,
      descripcion: formData.descripcion,
      fecha: new Date(formData.fecha),
      ubicacion: formData.ubicacion,
      capacidad: parseInt(formData.capacidad),
      inscriptos: 0,
      estado: 'activo'
    });
    setOpenDialog(false);
    form.resetForm();
  };

  const form = useFormCrud(handleCreateEvento, {
    nombre: '',
    descripcion: '',
    fecha: '',
    ubicacion: '',
    capacidad: ''
  });

  const handleDelete = async (eventoId) => {
    if (confirm('¿Estás seguro de que deseas eliminar este evento?')) {
      await remove(eventoId);
    }
  };

  if (loading) return <div>Cargando eventos...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <Box>
      <Button onClick={() => setOpenDialog(true)} variant="contained">
        + Crear Evento
      </Button>

      <TableContainer component={Paper} sx={{ mt: 3, bgcolor: colors.tableCard }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ color: colors.textPrimary }}>Nombre</TableCell>
              <TableCell sx={{ color: colors.textPrimary }}>Fecha</TableCell>
              <TableCell sx={{ color: colors.textPrimary }}>Ubicación</TableCell>
              <TableCell sx={{ color: colors.textPrimary }}>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {eventos.map((evento) => (
              <TableRow key={evento.id}>
                <TableCell sx={{ color: colors.textPrimary }}>{evento.nombre}</TableCell>
                <TableCell sx={{ color: colors.textPrimary }}>
                  {new Date(evento.fecha).toLocaleDateString()}
                </TableCell>
                <TableCell sx={{ color: colors.textPrimary }}>{evento.ubicacion}</TableCell>
                <TableCell>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => handleDelete(evento.id)}
                  >
                    Eliminar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <Box sx={{ p: 3, minWidth: 400 }}>
          <form onSubmit={(e) => form.handleSubmit(e, validarEvento)}>
            <TextField
              fullWidth
              label="Nombre"
              name="nombre"
              value={form.formData.nombre}
              onChange={form.handleInputChange}
              error={!!form.errors.nombre}
              helperText={form.errors.nombre}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Descripción"
              name="descripcion"
              value={form.formData.descripcion}
              onChange={form.handleInputChange}
              margin="normal"
              multiline
              rows={3}
            />
            <TextField
              fullWidth
              label="Fecha"
              name="fecha"
              type="date"
              value={form.formData.fecha}
              onChange={form.handleInputChange}
              error={!!form.errors.fecha}
              helperText={form.errors.fecha}
              margin="normal"
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              fullWidth
              label="Ubicación"
              name="ubicacion"
              value={form.formData.ubicacion}
              onChange={form.handleInputChange}
              error={!!form.errors.ubicacion}
              helperText={form.errors.ubicacion}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Capacidad"
              name="capacidad"
              type="number"
              value={form.formData.capacidad}
              onChange={form.handleInputChange}
              margin="normal"
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              sx={{ mt: 2 }}
              disabled={form.loading}
            >
              {form.loading ? 'Creando...' : 'Crear Evento'}
            </Button>
          </form>
        </Box>
      </Dialog>
    </Box>
  );
}
```

## 2. Ejemplo: Componente Material Educativo

```javascript
import { useState } from 'react';
import { Box, Button, Card, CardContent, Typography, Dialog, TextField } from '@mui/material';
import { useFirestoreCollection, useFormCrud } from '../helpers/firebaseHooks';

export function MaterialEducativo({ colors }) {
  const { data: materiales, loading, error, create, remove } = useFirestoreCollection('materialEducativo');
  const [openDialog, setOpenDialog] = useState(false);

  const handleCreateMaterial = async (formData) => {
    await create({
      titulo: formData.titulo,
      descripcion: formData.descripcion,
      archivo: formData.archivo,
      tipo: formData.tipo,
      categoria: formData.categoria
    });
    setOpenDialog(false);
    form.resetForm();
  };

  const form = useFormCrud(handleCreateMaterial, {
    titulo: '',
    descripcion: '',
    archivo: '',
    tipo: '',
    categoria: ''
  });

  if (loading) return <div>Cargando materiales...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <Box>
      <Button onClick={() => setOpenDialog(true)} variant="contained">
        + Crear Material
      </Button>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 2, mt: 3 }}>
        {materiales.map((material) => (
          <Card key={material.id} sx={{ bgcolor: colors.tableCard }}>
            <CardContent>
              <Typography color={colors.textActive} variant="h6">
                {material.titulo}
              </Typography>
              <Typography color={colors.textPrimary} variant="body2">
                {material.descripcion}
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Button size="small" color="error" onClick={() => remove(material.id)}>
                  Eliminar
                </Button>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <Box sx={{ p: 3, minWidth: 400 }}>
          <form onSubmit={(e) => form.handleSubmit(e)}>
            <TextField
              fullWidth
              label="Título"
              name="titulo"
              value={form.formData.titulo}
              onChange={form.handleInputChange}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Descripción"
              name="descripcion"
              value={form.formData.descripcion}
              onChange={form.handleInputChange}
              margin="normal"
              multiline
              rows={3}
            />
            <TextField
              fullWidth
              label="URL del archivo"
              name="archivo"
              value={form.formData.archivo}
              onChange={form.handleInputChange}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Tipo"
              name="tipo"
              select
              value={form.formData.tipo}
              onChange={form.handleInputChange}
              margin="normal"
            >
              <MenuItem value="PDF">PDF</MenuItem>
              <MenuItem value="Video">Video</MenuItem>
              <MenuItem value="Documento">Documento</MenuItem>
              <MenuItem value="Imagen">Imagen</MenuItem>
            </TextField>
            <Button
              type="submit"
              variant="contained"
              fullWidth
              sx={{ mt: 2 }}
              disabled={form.loading}
            >
              {form.loading ? 'Creando...' : 'Crear Material'}
            </Button>
          </form>
        </Box>
      </Dialog>
    </Box>
  );
}
```

## 3. Ejemplo: Componente Grupos con Actualización

```javascript
import { Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton } from '@mui/material';
import { EditOutlined, DeleteOutlined } from '@mui/icons-material';
import { useFirestoreCollection } from '../helpers/firebaseHooks';

export function Grupos({ colors }) {
  const { data: grupos, loading, error, remove, update } = useFirestoreCollection('grupos');

  const handleUpdateGrupo = async (grupoId, newData) => {
    await update(grupoId, newData);
  };

  const handleDeleteGrupo = async (grupoId) => {
    if (confirm('¿Eliminar este grupo?')) {
      await remove(grupoId);
    }
  };

  if (loading) return <div>Cargando grupos...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <TableContainer component={Paper} sx={{ bgcolor: colors.tableCard, borderRadius: 3 }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell sx={{ color: colors.textPrimary, fontWeight: 700 }}>Nombre</TableCell>
            <TableCell sx={{ color: colors.textPrimary, fontWeight: 700 }}>Fecha Inicio</TableCell>
            <TableCell sx={{ color: colors.textPrimary, fontWeight: 700 }}>Fecha Fin</TableCell>
            <TableCell sx={{ color: colors.textPrimary, fontWeight: 700 }}>Miembros</TableCell>
            <TableCell sx={{ color: colors.textPrimary, fontWeight: 700 }}>Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {grupos.map((grupo) => (
            <TableRow key={grupo.id}>
              <TableCell sx={{ color: colors.textPrimary }}>{grupo.nombre}</TableCell>
              <TableCell sx={{ color: colors.textPrimary }}>{grupo.inicio}</TableCell>
              <TableCell sx={{ color: colors.textPrimary }}>{grupo.fin}</TableCell>
              <TableCell sx={{ color: colors.textPrimary }}>
                {grupo.miembros}/{grupo.capacidadTotal}
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <IconButton
                    size="small"
                    sx={{ color: colors.editIcon }}
                    onClick={() => handleUpdateGrupo(grupo.id, { ...grupo, miembros: grupo.miembros + 1 })}
                  >
                    <EditOutlined />
                  </IconButton>
                  <IconButton
                    size="small"
                    sx={{ color: colors.deleteIcon }}
                    onClick={() => handleDeleteGrupo(grupo.id)}
                  >
                    <DeleteOutlined />
                  </IconButton>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
```

## 4. Búsqueda y Filtrado

```javascript
import { useState } from 'react';
import { Box, TextField, Button } from '@mui/material';
import { useFirestoreCollection } from '../helpers/firebaseHooks';

export function ListadoConBusqueda({ colors }) {
  const { data, search, getOrdered } = useFirestoreCollection('usuarios');
  const [searchTerm, setSearchTerm] = useState('');
  const [resultados, setResultados] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      const results = await search('nombre', searchTerm);
      setResultados(results);
    }
  };

  const handleGetRecientes = async () => {
    const recientes = await getOrdered('createdAt', 'desc', 10);
    setResultados(recientes);
  };

  return (
    <Box>
      <form onSubmit={handleSearch}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre..."
          />
          <Button type="submit" variant="contained">
            Buscar
          </Button>
          <Button onClick={handleGetRecientes} variant="outlined">
            Ver Recientes
          </Button>
        </Box>
      </form>

      {/* Mostrar resultados */}
      {resultados.map((item) => (
        <Box key={item.id} sx={{ p: 2, borderBottom: '1px solid #ccc' }}>
          {/* Tu contenido aquí */}
        </Box>
      ))}
    </Box>
  );
}
```

## Ventajas de este Enfoque

✅ **Reutilización**: El mismo hook funciona para cualquier colección
✅ **Menos código**: No necesitas escribir lógica CRUD repetida
✅ **Manejo de errores**: Incluido automáticamente
✅ **Estados automáticos**: loading, error, data
✅ **Validación flexible**: Pasa tu función de validación personalizada
✅ **Sincronización**: Los datos se actualizan automáticamente en la UI
