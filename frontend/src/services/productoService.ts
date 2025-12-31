import axios from 'axios';

// Configurar la base URL de la API
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interfaz para Productos
export interface Producto {
  id?: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  cantidad: number;
  categoria?: string;
  activo?: number;
  fechaCreacion?: string;
  fechaActualizacion?: string;
}

// Servicio de Productos
export const ProductoService = {
  // Obtener todos los productos
  getAll: async (): Promise<Producto[]> => {
    try {
      const response = await api.get('/productos');
      return response.data.data;
    } catch (error) {
      console.error('Error al obtener productos:', error);
      throw error;
    }
  },

  // Obtener un producto por ID
  getById: async (id: number): Promise<Producto> => {
    try {
      const response = await api.get(`/productos/${id}`);
      return response.data.data;
    } catch (error) {
      console.error('Error al obtener producto:', error);
      throw error;
    }
  },

  // Crear un nuevo producto
  create: async (producto: Producto): Promise<any> => {
    try {
      const response = await api.post('/productos', producto);
      return response.data;
    } catch (error) {
      console.error('Error al crear producto:', error);
      throw error;
    }
  },

  // Actualizar un producto
  update: async (id: number, producto: Producto): Promise<any> => {
    try {
      const response = await api.put(`/productos/${id}`, producto);
      return response.data;
    } catch (error) {
      console.error('Error al actualizar producto:', error);
      throw error;
    }
  },

  // Eliminar un producto
  delete: async (id: number): Promise<any> => {
    try {
      const response = await api.delete(`/productos/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      throw error;
    }
  },
};
