import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButton,
  IonList,
  IonLabel,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonLoading,
  IonFab,
  IonFabButton,
  IonToast,
} from '@ionic/react';
import { add, create, trash, refresh } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { ProductoService, Producto } from '../services/productoService';
import './ListaProductos.css';

const ListaProductos: React.FC = () => {
  const history = useHistory();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    cargarProductos();
  }, [refreshKey]);

  // Recargar cuando se vuelve a esta página
  useEffect(() => {
    const unsubscribe = history.listen(() => {
      setRefreshKey(prev => prev + 1);
    });
    return unsubscribe;
  }, [history]);

  const cargarProductos = async () => {
    setLoading(true);
    try {
      const data = await ProductoService.getAll();
      setProductos(data);
    } catch (error) {
      console.error('Error al cargar productos:', error);
      setToastMessage('Error al cargar productos');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (id?: number) => {
    if (id) {
      history.push(`/editar/${id}`);
    }
  };

  const handleDelete = async (id?: number) => {
    if (!id) return;

    if (window.confirm('¿Estás seguro de que deseas eliminar este producto?')) {
      try {
        await ProductoService.delete(id);
        setToastMessage('Producto eliminado exitosamente');
        setShowToast(true);
        // Recarga inmediata de la lista
        setRefreshKey(prev => prev + 1);
      } catch (error) {
        console.error('Error al eliminar:', error);
        setToastMessage('Error al eliminar producto');
        setShowToast(true);
      }
    }
  };

  const handleCreate = () => {
    history.push('/crear');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Gestión de Productos</IonTitle>
          <IonButton 
            slot="end" 
            color="light" 
            onClick={() => setRefreshKey(prev => prev + 1)}
            fill="clear"
          >
            <IonIcon icon={refresh} />
          </IonButton>
        </IonToolbar>
      </IonHeader>
      
      <IonContent fullscreen>
        <IonLoading isOpen={loading} message="Cargando productos..." />
        
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Productos</IonTitle>
          </IonToolbar>
        </IonHeader>

        {productos.length === 0 && !loading ? (
          <div className="empty-state">
            <p>No hay productos disponibles</p>
            <IonButton color="primary" onClick={handleCreate}>
              Crear Primer Producto
            </IonButton>
          </div>
        ) : (
          <IonList>
            {productos.map((producto) => (
              <IonCard key={producto.id} className="producto-card">
                <IonCardHeader>
                  <IonLabel>
                    <h2>{producto.nombre}</h2>
                  </IonLabel>
                </IonCardHeader>
                <IonCardContent>
                  {producto.descripcion && (
                    <p>
                      <strong>Descripción:</strong> {producto.descripcion}
                    </p>
                  )}
                  <p>
                    <strong>Precio:</strong> ${producto.precio.toFixed(2)}
                  </p>
                  <p>
                    <strong>Cantidad:</strong> {producto.cantidad} unidades
                  </p>
                  {producto.categoria && (
                    <p>
                      <strong>Categoría:</strong> {producto.categoria}
                    </p>
                  )}
                  
                  <div className="button-group">
                    <IonButton
                      size="small"
                      color="warning"
                      onClick={() => handleEdit(producto.id)}
                    >
                      <IonIcon slot="start" icon={create} />
                      Editar
                    </IonButton>
                    <IonButton
                      size="small"
                      color="danger"
                      onClick={() => handleDelete(producto.id)}
                    >
                      <IonIcon slot="start" icon={trash} />
                      Eliminar
                    </IonButton>
                  </div>
                </IonCardContent>
              </IonCard>
            ))}
          </IonList>
        )}

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton color="success" onClick={handleCreate}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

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

export default ListaProductos;
