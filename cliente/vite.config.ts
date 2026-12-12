// Importo la función de configuración de Vite y el complemento oficial de React.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Exporto mi configuración de Vite para compilar y servir la aplicación React.
export default defineConfig({
  plugins: [react()],
});
