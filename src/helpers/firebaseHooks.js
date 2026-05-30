import { useState, useEffect, useCallback } from 'react';
import {
  getAllDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
  getDocumentsByField,
  getOrderedDocuments,
} from './firestoreHelper';

/**
 * Hook personalizado para gestionar CRUD de cualquier colección
 * @param {string} collectionName - Nombre de la colección en Firestore
 * @returns {object} - Estado y funciones para CRUD
 */
export function useFirestoreCollection(collectionName) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Cargar todos los documentos
  const loadData = useCallback(async (constraints = []) => {
    try {
      setLoading(true);
      setError(null);
      const documents = await getAllDocuments(collectionName, constraints);
      setData(documents);
      return documents;
    } catch (err) {
      setError(err.message);
      console.error(`Error cargando datos de ${collectionName}:`, err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [collectionName]);

  // Cargar documentos al montar el componente
  useEffect(() => {
    loadData();
  }, [collectionName, loadData]);

  // Crear documento
  const create = useCallback(
    async (documentData) => {
      try {
        setError(null);
        const id = await createDocument(collectionName, documentData);
        const newDoc = { id, ...documentData, createdAt: new Date(), updatedAt: new Date() };
        setData([...data, newDoc]);
        return id;
      } catch (err) {
        setError(err.message);
        console.error(`Error creando documento en ${collectionName}:`, err);
        throw err;
      }
    },
    [collectionName, data]
  );

  // Actualizar documento
  const update = useCallback(
    async (docId, documentData) => {
      try {
        setError(null);
        await updateDocument(collectionName, docId, documentData);
        setData(
          data.map((doc) =>
            doc.id === docId ? { ...doc, ...documentData, updatedAt: new Date() } : doc
          )
        );
      } catch (err) {
        setError(err.message);
        console.error(`Error actualizando documento en ${collectionName}:`, err);
        throw err;
      }
    },
    [collectionName, data]
  );

  // Eliminar documento
  const remove = useCallback(
    async (docId) => {
      try {
        setError(null);
        await deleteDocument(collectionName, docId);
        setData(data.filter((doc) => doc.id !== docId));
      } catch (err) {
        setError(err.message);
        console.error(`Error eliminando documento de ${collectionName}:`, err);
        throw err;
      }
    },
    [collectionName, data]
  );

  // Buscar documentos por campo
  const search = useCallback(
    async (fieldName, fieldValue) => {
      try {
        setError(null);
        const results = await getDocumentsByField(collectionName, fieldName, fieldValue);
        return results;
      } catch (err) {
        setError(err.message);
        console.error(`Error buscando en ${collectionName}:`, err);
        throw err;
      }
    },
    [collectionName]
  );

  // Obtener documentos ordenados
  const getOrdered = useCallback(
    async (orderByField = 'createdAt', direction = 'desc', limitCount = null) => {
      try {
        setError(null);
        const results = await getOrderedDocuments(
          collectionName,
          orderByField,
          direction,
          limitCount
        );
        return results;
      } catch (err) {
        setError(err.message);
        console.error(`Error obteniendo documentos ordenados de ${collectionName}:`, err);
        throw err;
      }
    },
    [collectionName]
  );

  // Limpiar error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    data,
    loading,
    error,
    clearError,
    loadData,
    create,
    update,
    remove,
    search,
    getOrdered,
  };
}

/**
 * Hook para gestionar un formulario genérico
 * @param {function} onSubmit - Función a ejecutar al enviar el formulario
 * @param {object} initialValues - Valores iniciales del formulario
 * @returns {object} - Estado y funciones del formulario
 */
export function useFormCrud(onSubmit, initialValues = {}) {
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  }, [errors]);

  const handleSubmit = useCallback(
    async (e, validateFn) => {
      e?.preventDefault();

      if (validateFn) {
        const validationErrors = validateFn(formData);
        if (Object.keys(validationErrors).length > 0) {
          setErrors(validationErrors);
          return;
        }
      }

      try {
        setLoading(true);
        setErrors({});
        await onSubmit(formData);
        setSuccessMessage('Operación completada exitosamente');
      } catch (error) {
        setErrors({ submit: error.message });
        setSuccessMessage('');
      } finally {
        setLoading(false);
      }
    },
    [formData, errors, onSubmit]
  );

  const resetForm = useCallback(() => {
    setFormData(initialValues);
    setErrors({});
    setSuccessMessage('');
  }, [initialValues]);

  const setFieldValue = useCallback((name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  return {
    formData,
    errors,
    loading,
    successMessage,
    handleInputChange,
    handleSubmit,
    resetForm,
    setFieldValue,
    setErrors,
    setSuccessMessage,
  };
}
