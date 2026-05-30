# Guía de Uso - Firestore Helper

Este helper proporciona funciones CRUD genéricas para interactuar con Firestore de forma consistente en toda la aplicación.

## Funciones Disponibles

### 1. **createDocument** - Crear un nuevo documento
```javascript
import { createDocument } from './helpers/firestoreHelper';

// Uso básico
const userId = await createDocument('usuarios', {
  nombre: 'Juan',
  apellido: 'Pérez',
  email: 'juan@example.com',
  rol: 'vecino'
});
```

### 2. **getDocumentById** - Obtener un documento por ID
```javascript
const usuario = await getDocumentById('usuarios', 'userId123');
console.log(usuario); // { id: 'userId123', nombre: 'Juan', ... }
```

### 3. **getAllDocuments** - Obtener todos los documentos de una colección
```javascript
const usuarios = await getAllDocuments('usuarios');
```

### 4. **getDocumentsByField** - Buscar documentos por campo específico
```javascript
// Buscar todos los usuarios con rol 'promotor'
const promotores = await getDocumentsByField('usuarios', 'rol', 'promotor');
```

### 5. **updateDocument** - Actualizar un documento
```javascript
await updateDocument('usuarios', 'userId123', {
  nombre: 'Juan Carlos',
  rol: 'manzanero'
});
```

### 6. **deleteDocument** - Borrar un documento
```javascript
await deleteDocument('usuarios', 'userId123');
```

### 7. **getOrderedDocuments** - Obtener documentos ordenados
```javascript
// Obtener los últimos 10 usuarios creados
const usuarioRecientes = await getOrderedDocuments(
  'usuarios',
  'createdAt', // campo para ordenar
  'desc',      // dirección (asc o desc)
  10           // límite
);
```

### 8. **getPaginatedDocuments** - Obtener documentos con paginación
```javascript
// Primera página
const pagina1 = await getPaginatedDocuments('usuarios', 10);

// Segunda página (pasando el último documento)
const pagina2 = await getPaginatedDocuments('usuarios', 10, pagina1[pagina1.length - 1]);
```

### 9. **createMultipleDocuments** - Crear múltiples documentos
```javascript
const usuariosData = [
  { nombre: 'Juan', email: 'juan@example.com' },
  { nombre: 'María', email: 'maria@example.com' },
  { nombre: 'Pedro', email: 'pedro@example.com' }
];

const ids = await createMultipleDocuments('usuarios', usuariosData);
```

### 10. **countDocuments** - Contar documentos
```javascript
const totalUsuarios = await countDocuments('usuarios');
const totalPromotores = await countDocuments('usuarios', [
  where('rol', '==', 'promotor')
]);
```

### 11. **documentExists** - Verificar si un documento existe
```javascript
const existe = await documentExists('usuarios', 'userId123');
if (existe) {
  console.log('El usuario existe');
}
```

## Ejemplos por Sección

### Usuarios
```javascript
import { createDocument, getAllDocuments, updateDocument, deleteDocument } from './helpers/firestoreHelper';

// Crear usuario
const usuarioId = await createDocument('usuarios', {
  nombre: 'Juan',
  apellido: 'Pérez',
  email: 'juan@example.com',
  dni: '12345678',
  nick: 'juanperez',
  rol: 'vecino',
  activo: true
});

// Obtener todos los usuarios
const usuarios = await getAllDocuments('usuarios');

// Actualizar usuario
await updateDocument('usuarios', usuarioId, {
  rol: 'promotor'
});

// Eliminar usuario
await deleteDocument('usuarios', usuarioId);
```

### Material Educativo
```javascript
// Crear material
const materialId = await createDocument('materialEducativo', {
  titulo: 'Guía de Reciclaje',
  descripcion: 'Aprende cómo reciclar correctamente',
  archivo: 'url/al/archivo.pdf',
  tipo: 'PDF',
  categoría: 'Educación'
});

// Obtener todos los materiales
const materiales = await getAllDocuments('materialEducativo');

// Buscar materiales por tipo
const pdfs = await getDocumentsByField('materialEducativo', 'tipo', 'PDF');
```

### Eventos
```javascript
// Crear evento
const eventoId = await createDocument('eventos', {
  nombre: 'Jornada de Limpieza',
  descripcion: 'Jornada de limpieza comunitaria',
  fecha: new Date('2026-06-15'),
  ubicacion: 'Parque Central',
  capacidad: 50,
  inscriptos: 0,
  estado: 'activo'
});

// Obtener eventos próximos (últimos primero)
const eventosProximos = await getOrderedDocuments('eventos', 'fecha', 'asc', 10);

// Actualizar inscripción
await updateDocument('eventos', eventoId, {
  inscriptos: 25
});
```

### Grupos
```javascript
// Crear grupo
const grupoId = await createDocument('grupos', {
  nombre: 'Colegio Santa María',
  descripcion: 'Grupo del colegio',
  inicio: '2026-04-01',
  fin: '2026-11-30',
  capacidadTotal: 30,
  miembros: 25,
  encargado: 'userId123'
});

// Obtener todos los grupos
const grupos = await getAllDocuments('grupos');

// Obtener grupos de un encargado específico
const gruposEncargado = await getDocumentsByField('grupos', 'encargado', 'userId123');
```

## Notas Importantes

1. **Timestamps automáticos**: Las funciones `createDocument` y `updateDocument` agregados automáticamente:
   - `createdAt`: Fecha de creación
   - `updatedAt`: Fecha de última actualización

2. **Manejo de errores**: Todas las funciones lanzan excepciones que deben ser capturadas con try/catch

3. **Consultas avanzadas**: Para consultas más complejas, puedes usar directamente las funciones de Firestore:
   ```javascript
   import { query, where, and, or } from 'firebase/firestore';
   
   const constraints = [
     where('rol', '==', 'promotor'),
     where('activo', '==', true)
   ];
   const usuarios = await getAllDocuments('usuarios', constraints);
   ```

4. **Estructura recomendada de documentos**:
   ```javascript
   {
     // Campos específicos
     nombre: 'Juan',
     email: 'juan@example.com',
     
     // Timestamps (automáticos)
     createdAt: new Date(),
     updatedAt: new Date()
   }
   ```

## Integración en Componentes React

```javascript
import { useState, useEffect } from 'react';
import { getAllDocuments, createDocument } from '../helpers/firestoreHelper';

export function MiComponente() {
  const [datos, setDatos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        const resultado = await getAllDocuments('miColeccion');
        setDatos(resultado);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, []);

  const handleCrear = async (nuevoItem) => {
    try {
      const id = await createDocument('miColeccion', nuevoItem);
      setDatos([...datos, { id, ...nuevoItem }]);
    } catch (err) {
      setError(err.message);
    }
  };

  if (cargando) return <div>Cargando...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    // Tu JSX aquí
  );
}
```
