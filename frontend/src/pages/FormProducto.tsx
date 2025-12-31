import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButton,
  IonInput,
  IonItem,
  IonLabel,
  IonLoading,
  IonToast,
  IonBackButton,
  IonButtons,
  IonTextarea,
} from '@ionic/react';
import { useHistory, useParams } from 'react-router-dom';
import { ProductoService, Producto } from '../services/productoService';
import './FormProducto.css';

interface RouteParams {
  id?: string;
}

const FormProducto: React.FC = () => {
  const history = useHistory();
  const { id } = useParams<RouteParams>();
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState<Producto>({
    nombre: '',
    descripcion: '',
    precio: 0,
    cantidad: 0,
    categoria: '',
  });

  useEffect(() => {
    if (id) {
      setIsEditMode(true);
      cargarProducto(parseInt(id));
    }
  }, [id]);

  const cargarProducto = async (productoId: number) => {
    setLoading(true);
    try {
      const producto = await ProductoService.getById(productoId);
      setFormData(producto);
    } catch (error) {
      console.error('Error al cargar producto:', error);
      setToastMessage('Error al cargar el producto');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof Producto, value: any) => {
    setFormData({
      ...formData,
      [field]: field === 'precio' || field === 'cantidad' ? parseFloat(value) : value,
    });
  };

  const validateForm = (): boolean => {
    if (!formData.nombre.trim()) {
      setToastMessage('El nombre del producto es requerido');
      setShowToast(true);
      return false;
    }

    if (formData.precio < 0) {
      setToastMessage('El precio no puede ser negativo');
      setShowToast(true);
      return false;
    }

    if (formData.cantidad < 0) {
      setToastMessage('La cantidad no puede ser negativa');
      setShowToast(true);
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      if (isEditMode && formData.id) {
        await ProductoService.update(formData.id, formData);
        setToastMessage('Producto actualizado exitosamente');
      } else {
        await ProductoService.create(formData);
        setToastMessage('Producto creado exitosamente');
      }
      setShowToast(true);
      // Redirigir después de 500ms para que se vea el toast
      setTimeout(() => {
        history.push('/', { reload: true });
      }, 500);
    } catch (error) {
      console.error('Error al guardar:', error);
      setToastMessage('Error al guardar el producto');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    history.goBack();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/" />
          </IonButtons>
          <IonTitle>
            {isEditMode ? 'Editar Producto' : 'Crear Producto'}
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonLoading isOpen={loading} message="Procesando..." />

        <div className="form-container">
          <IonItem>
            <IonLabel position="floating">Nombre del Producto *</IonLabel>
            <IonInput
              type="text"
              value={formData.nombre}
              onIonChange={(e) => handleInputChange('nombre', e.detail.value)}
              placeholder="Ej: Laptop Dell"
            />
          </IonItem>

          <IonItem>
            <IonLabel position="floating">Descripción</IonLabel>
            <IonTextarea
              value={formData.descripcion}
              onIonChange={(e) => handleInputChange('descripcion', e.detail.value)}
              placeholder="Ingresa una descripción del producto"
              rows={4}
            />
          </IonItem>

          <IonItem>
            <IonLabel position="floating">Precio *</IonLabel>
            <IonInput
              type="number"
              value={formData.precio}
              onIonChange={(e) => handleInputChange('precio', e.detail.value)}
              placeholder="0.00"
              step="0.01"
            />
          </IonItem>

          <IonItem>
            <IonLabel position="floating">Cantidad en Stock</IonLabel>
            <IonInput
              type="number"
              value={formData.cantidad}
              onIonChange={(e) => handleInputChange('cantidad', e.detail.value)}
              placeholder="0"
            />
          </IonItem>

          <IonItem>
            <IonLabel position="floating">Categoría</IonLabel>
            <IonInput
              type="text"
              value={formData.categoria}
              onIonChange={(e) => handleInputChange('categoria', e.detail.value)}
              placeholder="Ej: Electrónica"
            />
          </IonItem>

          <div className="button-container">
            <IonButton
              expand="block"
              color="success"
              size="large"
              onClick={handleSubmit}
            >
              {isEditMode ? 'Actualizar' : 'Crear'} Producto
            </IonButton>
            <IonButton
              expand="block"
              color="medium"
              size="large"
              onClick={handleCancel}
            >
              Cancelar
            </IonButton>
          </div>
        </div>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2000}
        />
      </IonContent>
    </IonPage>
  );
};

export default FormProducto;
