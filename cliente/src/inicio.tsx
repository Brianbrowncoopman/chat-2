// Importo React, ReactDOM, mis estilos globales y mi componente principal.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Aplicacion } from './Aplicacion';
import './estilos/chat.css';

// Busco el elemento raíz en el HTML y monto toda mi aplicación dentro de StrictMode.
const elementoRaiz = document.getElementById('raiz');

if (elementoRaiz) {
  createRoot(elementoRaiz).render(
    <StrictMode>
      <Aplicacion />
    </StrictMode>
  );
}
