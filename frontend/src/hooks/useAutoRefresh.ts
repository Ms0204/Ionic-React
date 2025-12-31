// Hook personalizado para actualización automática en tiempo real
import { useEffect, useCallback } from 'react';

export const useAutoRefresh = (callback: () => void, interval: number = 10000) => {
  useEffect(() => {
    // Ejecutar inmediatamente
    callback();

    // Configurar intervalo de actualización automática
    const timer = setInterval(callback, interval);

    // Limpiar intervalo al desmontar
    return () => clearInterval(timer);
  }, [callback, interval]);
};
