import {
  collection,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  QueryConstraint,
} from "firebase/firestore";
import { db } from "../config/firebase";

/**
 * Crear un nuevo documento en una colección
 * @param {string} collectionName - Nombre de la colección
 * @param {object} data - Datos del documento
 * @returns {Promise<string>} - ID del documento creado
 */
export const createDocument = async (collectionName, data) => {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log(`Documento creado en ${collectionName} con ID: ${docRef.id}`);
    return docRef.id;
  } catch (error) {
    console.error(`Error al crear documento en ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Obtener un documento por ID
 * @param {string} collectionName - Nombre de la colección
 * @param {string} docId - ID del documento
 * @returns {Promise<object>} - Datos del documento
 */
export const getDocumentById = async (collectionName, docId) => {
  try {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      console.log(`El documento con ID ${docId} no existe en ${collectionName}`);
      return null;
    }
  } catch (error) {
    console.error(`Error al obtener documento de ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Obtener todos los documentos de una colección
 * @param {string} collectionName - Nombre de la colección
 * @param {array} constraints - Restricciones de consulta (where, orderBy, limit, etc)
 * @returns {Promise<array>} - Array de documentos
 */
export const getAllDocuments = async (collectionName, constraints = []) => {
  try {
    const collectionRef = collection(db, collectionName);
    const q = constraints.length > 0 ? query(collectionRef, ...constraints) : collectionRef;
    const querySnapshot = await getDocs(q);

    const documents = [];
    querySnapshot.forEach((doc) => {
      documents.push({ id: doc.id, ...doc.data() });
    });

    console.log(`Se obtuvieron ${documents.length} documentos de ${collectionName}`);
    return documents;
  } catch (error) {
    console.error(`Error al obtener documentos de ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Buscar documentos por campo
 * @param {string} collectionName - Nombre de la colección
 * @param {string} fieldName - Nombre del campo
 * @param {any} fieldValue - Valor a buscar
 * @returns {Promise<array>} - Array de documentos que coinciden
 */
export const getDocumentsByField = async (collectionName, fieldName, fieldValue) => {
  try {
    const collectionRef = collection(db, collectionName);
    const q = query(collectionRef, where(fieldName, "==", fieldValue));
    const querySnapshot = await getDocs(q);

    const documents = [];
    querySnapshot.forEach((doc) => {
      documents.push({ id: doc.id, ...doc.data() });
    });

    console.log(`Se encontraron ${documents.length} documentos en ${collectionName} donde ${fieldName} = ${fieldValue}`);
    return documents;
  } catch (error) {
    console.error(`Error al buscar documentos en ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Actualizar un documento
 * @param {string} collectionName - Nombre de la colección
 * @param {string} docId - ID del documento
 * @param {object} data - Datos a actualizar
 * @returns {Promise<void>}
 */
export const updateDocument = async (collectionName, docId, data) => {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      ...data,
      updatedAt: new Date(),
    });
    console.log(`Documento actualizado en ${collectionName} con ID: ${docId}`);
  } catch (error) {
    console.error(`Error al actualizar documento en ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Borrar un documento
 * @param {string} collectionName - Nombre de la colección
 * @param {string} docId - ID del documento
 * @returns {Promise<void>}
 */
export const deleteDocument = async (collectionName, docId) => {
  try {
    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);
    console.log(`Documento eliminado de ${collectionName} con ID: ${docId}`);
  } catch (error) {
    console.error(`Error al eliminar documento de ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Obtener documentos con paginación
 * @param {string} collectionName - Nombre de la colección
 * @param {number} pageSize - Cantidad de documentos por página
 * @param {object} lastDoc - Último documento de la página anterior (para el siguiente)
 * @param {array} constraints - Restricciones de consulta adicionales
 * @returns {Promise<array>} - Array de documentos paginados
 */
export const getPaginatedDocuments = async (
  collectionName,
  pageSize = 10,
  lastDoc = null,
  constraints = []
) => {
  try {
    const collectionRef = collection(db, collectionName);
    let queryConstraints = [...constraints];

    if (lastDoc) {
      queryConstraints.push(startAfter(lastDoc));
    }

    queryConstraints.push(limit(pageSize));

    const q = query(collectionRef, ...queryConstraints);
    const querySnapshot = await getDocs(q);

    const documents = [];
    querySnapshot.forEach((doc) => {
      documents.push({ id: doc.id, ...doc.data() });
    });

    console.log(`Se obtuvieron ${documents.length} documentos de ${collectionName} (página)`);
    return documents;
  } catch (error) {
    console.error(`Error al obtener documentos paginados de ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Obtener documentos ordenados
 * @param {string} collectionName - Nombre de la colección
 * @param {string} orderByField - Campo por el que ordenar
 * @param {string} direction - Dirección del orden ('asc' o 'desc')
 * @param {number} limitCount - Límite de documentos a obtener
 * @returns {Promise<array>} - Array de documentos ordenados
 */
export const getOrderedDocuments = async (
  collectionName,
  orderByField = "createdAt",
  direction = "desc",
  limitCount = null
) => {
  try {
    const collectionRef = collection(db, collectionName);
    let queryConstraints = [orderBy(orderByField, direction)];

    if (limitCount) {
      queryConstraints.push(limit(limitCount));
    }

    const q = query(collectionRef, ...queryConstraints);
    const querySnapshot = await getDocs(q);

    const documents = [];
    querySnapshot.forEach((doc) => {
      documents.push({ id: doc.id, ...doc.data() });
    });

    console.log(`Se obtuvieron ${documents.length} documentos de ${collectionName} ordenados por ${orderByField}`);
    return documents;
  } catch (error) {
    console.error(`Error al obtener documentos ordenados de ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Crear múltiples documentos (batch)
 * @param {string} collectionName - Nombre de la colección
 * @param {array} dataArray - Array de objetos con datos
 * @returns {Promise<array>} - Array de IDs de documentos creados
 */
export const createMultipleDocuments = async (collectionName, dataArray) => {
  try {
    const ids = [];
    for (const data of dataArray) {
      const id = await createDocument(collectionName, data);
      ids.push(id);
    }
    console.log(`Se crearon ${ids.length} documentos en ${collectionName}`);
    return ids;
  } catch (error) {
    console.error(`Error al crear múltiples documentos en ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Contar documentos en una colección
 * @param {string} collectionName - Nombre de la colección
 * @param {array} constraints - Restricciones de consulta
 * @returns {Promise<number>} - Cantidad de documentos
 */
export const countDocuments = async (collectionName, constraints = []) => {
  try {
    const documents = await getAllDocuments(collectionName, constraints);
    return documents.length;
  } catch (error) {
    console.error(`Error al contar documentos en ${collectionName}:`, error);
    throw error;
  }
};

/**
 * Verificar si un documento existe
 * @param {string} collectionName - Nombre de la colección
 * @param {string} docId - ID del documento
 * @returns {Promise<boolean>}
 */
export const documentExists = async (collectionName, docId) => {
  try {
    const doc = await getDocumentById(collectionName, docId);
    return doc !== null;
  } catch (error) {
    console.error(`Error al verificar documento en ${collectionName}:`, error);
    throw error;
  }
};
