// Defino la estructura que representa a cada persona conectada en la sala.
export interface Participante {
  identificador: string;
  nombre: string;
}

// Defino la estructura de cada mensaje que intercambio dentro del chat.
export interface MensajeChat {
  identificador: string;
  autor: string;
  identificadorAutor: string;
  contenido: string;
  hora: string;
  esSistema: boolean;
}

// Defino la respuesta que devuelvo cuando alguien intenta ingresar a la sala.
export interface RespuestaIngreso {
  aceptado: boolean;
  motivo?: string;
  participantes?: Participante[];
}

// Defino los eventos que escucho desde el cliente hacia el servidor.
export interface EventosClienteAServidor {
  solicitar_ingreso: (
    nombre: string,
    responder: (respuesta: RespuestaIngreso) => void
  ) => void;
  enviar_mensaje: (contenido: string) => void;
  notificar_escritura: (estaEscribiendo: boolean) => void;
}

// Defino los eventos que emito desde el servidor hacia los clientes conectados.
export interface EventosServidorACliente {
  estado_sala: (participantes: Participante[]) => void;
  nuevo_mensaje: (mensaje: MensajeChat) => void;
  usuario_escribiendo: (datos: { nombre: string; estaEscribiendo: boolean }) => void;
  sala_llena: (mensaje: string) => void;
}
