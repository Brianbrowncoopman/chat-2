// Importo el cliente de Socket.IO y mis interfaces tipadas en español.
import { io, Socket } from 'socket.io-client';
import {
  EventosClienteAServidor,
  EventosServidorACliente,
} from '../tipos/chat';

// Leo la dirección del servidor desde la variable de entorno o uso localhost por defecto.
const urlServidor =
  import.meta.env.VITE_URL_SERVIDOR || 'http://localhost:3001';

// Creo y exporto una única instancia tipada de conexión Socket.IO para toda mi aplicación.
export const conexionSocket: Socket<
  EventosServidorACliente,
  EventosClienteAServidor
> = io(urlServidor, {
  transports: ['websocket', 'polling'],
  autoConnect: true,
});
