// Defino la estructura de cada persona conectada dentro de la sala.
export interface Participante {
  identificador: string;
  nombre: string;
}

// Defino la estructura de cada mensaje que muestro en la conversación.
export interface MensajeChat {
  identificador: string;
  autor: string;
  identificadorAutor: string;
  contenido: string;
  hora: string;
  esSistema: boolean;
}

// Defino la respuesta que recibo del servidor al intentar unirme al chat.
export interface RespuestaIngreso {
  aceptado: boolean;
  motivo?: string;
  participantes?: Participante[];
}

// Defino los eventos que envío desde mi cliente hacia el servidor Socket.IO.
export interface EventosClienteAServidor {
  solicitar_ingreso: (
    nombre: string,
    responder: (respuesta: RespuestaIngreso) => void
  ) => void;
  enviar_mensaje: (contenido: string) => void;
  notificar_escritura: (estaEscribiendo: boolean) => void;
}

// Defino los eventos que recibo en mi cliente desde el servidor Socket.IO.
export interface EventosServidorACliente {
  estado_sala: (participantes: Participante[]) => void;
  nuevo_mensaje: (mensaje: MensajeChat) => void;
  usuario_escribiendo: (datos: { nombre: string; estaEscribiendo: boolean }) => void;
  sala_llena: (mensaje: string) => void;
}
