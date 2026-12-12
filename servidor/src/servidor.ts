// Importo las dependencias necesarias para levantar el servidor HTTP y Socket.IO.
import { createServer } from 'http';
import { randomUUID } from 'crypto';
import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import {
  EventosClienteAServidor,
  EventosServidorACliente,
  MensajeChat,
  Participante,
} from './tipos/chat';

// Cargo las variables de entorno definidas en el archivo .env si existe.
dotenv.config();

// Defino el puerto donde escucharé peticiones y la capacidad máxima fija de dos personas.
const PUERTO = Number(process.env.PUERTO || process.env.PORT || 3001);
const CAPACIDAD_MAXIMA_SALA = 2;

// Obtengo la lista de orígenes permitidos para aceptar conexiones desde localhost y Vercel.
const origenesPermitidos = (
  process.env.ORIGEN_CLIENTE || 'http://localhost:5173'
)
  .split(',')
  .map((origen) => origen.trim())
  .filter(Boolean);

// Inicializo la aplicación Express y configuro el middleware de CORS y JSON.
const aplicacion = express();
aplicacion.use(
  cors({
    origin: origenesPermitidos,
    credentials: true,
  })
);
aplicacion.use(express.json());

// Creo el servidor HTTP nativo envolviendo mi aplicación Express.
const servidorHttp = createServer(aplicacion);

// Instancio el servidor de Socket.IO con los tipos en español y la configuración de CORS.
const servidorSocket = new Server<
  EventosClienteAServidor,
  EventosServidorACliente
>(servidorHttp, {
  cors: {
    origin: origenesPermitidos,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Mantengo en memoria el mapa de participantes activos indexado por su identificador de socket.
const participantesConectados = new Map<string, Participante>();

// Construyo una función auxiliar para obtener el arreglo actual de participantes.
function obtenerListaParticipantes(): Participante[] {
  // Devuelvo todos los valores almacenados en mi mapa de participantes.
  return Array.from(participantesConectados.values());
}

// Construyo una función auxiliar para formatear la hora actual en español.
function obtenerHoraActual(): string {
  // Retorno la hora y los minutos con formato de 24 horas.
  return new Date().toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Creo un mensaje de sistema para anunciar ingresos o salidas dentro del chat.
function crearMensajeSistema(texto: string): MensajeChat {
  // Devuelvo el objeto de mensaje marcado como mensaje del sistema.
  return {
    identificador: randomUUID(),
    autor: 'Sistema',
    identificadorAutor: 'sistema',
    contenido: texto,
    hora: obtenerHoraActual(),
    esSistema: true,
  };
}

// Expongo una ruta raíz para verificar rápidamente que mi servidor está activo.
aplicacion.get('/', (_peticion: Request, respuesta: Response) => {
  // Respondo con el estado actual de la sala y el límite configurado.
  respuesta.json({
    estado: 'activo',
    mensaje: 'Servidor de chat para dos personas funcionando correctamente.',
    participantesConectados: participantesConectados.size,
    capacidadMaxima: CAPACIDAD_MAXIMA_SALA,
  });
});

// Expongo una ruta de salud útil para plataformas de despliegue como Render o Railway.
aplicacion.get('/salud', (_peticion: Request, respuesta: Response) => {
  // Respondo con estado HTTP 200 indicando que el servicio está saludable.
  respuesta.status(200).json({ correcto: true });
});

// Escucho cada nueva conexión entrante de Socket.IO.
servidorSocket.on('connection', (conexion) => {
  // Envío de inmediato el estado actual de la sala al cliente recién conectado.
  conexion.emit('estado_sala', obtenerListaParticipantes());

  // Escucho cuando una persona solicita ingresar al chat indicando su nombre.
  conexion.on('solicitar_ingreso', (nombreRecibido, responder) => {
    // Limpio espacios sobrantes y limito la longitud del nombre ingresado.
    const nombreLimpio = nombreRecibido.trim().slice(0, 25);

    // Valido que la persona haya escrito un nombre válido antes de aceptarla.
    if (!nombreLimpio) {
      responder({
        aceptado: false,
        motivo: 'Necesito que escribas un nombre válido para entrar.',
      });
      return;
    }

    // Verifico si la sala ya alcanzó las dos personas y este socket aún no forma parte.
    if (
      participantesConectados.size >= CAPACIDAD_MAXIMA_SALA &&
      !participantesConectados.has(conexion.id)
    ) {
      const avisoSalaLlena =
        'La sala ya está completa con 2 personas. Intenta más tarde.';
      conexion.emit('sala_llena', avisoSalaLlena);
      responder({
        aceptado: false,
        motivo: avisoSalaLlena,
      });
      return;
    }

    // Registro al nuevo participante en mi mapa de conexiones activas.
    const nuevoParticipante: Participante = {
      identificador: conexion.id,
      nombre: nombreLimpio,
    };
    participantesConectados.set(conexion.id, nuevoParticipante);

    // Obtengo la lista actualizada y confirmo el ingreso al solicitante.
    const listaActualizada = obtenerListaParticipantes();
    responder({
      aceptado: true,
      participantes: listaActualizada,
    });

    // Notifico a todos los clientes conectados el nuevo estado de la sala.
    servidorSocket.emit('estado_sala', listaActualizada);

    // Envío un mensaje de sistema avisando que esta persona se unió al chat.
    servidorSocket.emit(
      'nuevo_mensaje',
      crearMensajeSistema(`${nuevoParticipante.nombre} se unió al chat.`)
    );
  });

  // Escucho los mensajes de texto enviados por un participante autorizado.
  conexion.on('enviar_mensaje', (contenidoRecibido) => {
    // Busco al remitente dentro de mi mapa de participantes registrados.
    const remitente = participantesConectados.get(conexion.id);
    if (!remitente) {
      return;
    }

    // Limpio los extremos del texto y descarto mensajes vacíos.
    const contenidoLimpio = contenidoRecibido.trim().slice(0, 1000);
    if (!contenidoLimpio) {
      return;
    }

    // Construyo el mensaje completo y lo retransmito a ambas personas en la sala.
    const mensajeParaEnviar: MensajeChat = {
      identificador: randomUUID(),
      autor: remitente.nombre,
      identificadorAutor: remitente.identificador,
      contenido: contenidoLimpio,
      hora: obtenerHoraActual(),
      esSistema: false,
    };

    servidorSocket.emit('nuevo_mensaje', mensajeParaEnviar);
  });

  // Escucho el indicador de escritura para avisar únicamente a la otra persona.
  conexion.on('notificar_escritura', (estaEscribiendo) => {
    // Verifico que quien escribe esté efectivamente dentro de la sala.
    const remitente = participantesConectados.get(conexion.id);
    if (!remitente) {
      return;
    }

    // Reenvío el estado de escritura a la otra persona sin devolvérmelo a mí mismo.
    conexion.broadcast.emit('usuario_escribiendo', {
      nombre: remitente.nombre,
      estaEscribiendo,
    });
  });

  // Escucho cuando una persona cierra la pestaña o pierde la conexión.
  conexion.on('disconnect', () => {
    // Verifico si el socket desconectado correspondía a un participante activo.
    const participanteSaliente = participantesConectados.get(conexion.id);
    if (!participanteSaliente) {
      return;
    }

    // Elimino al participante de la sala para liberar su cupo inmediatamente.
    participantesConectados.delete(conexion.id);

    // Detengo cualquier aviso de escritura pendiente de esa persona.
    conexion.broadcast.emit('usuario_escribiendo', {
      nombre: participanteSaliente.nombre,
      estaEscribiendo: false,
    });

    // Actualizo la lista de participantes y anuncio la salida en el chat.
    servidorSocket.emit('estado_sala', obtenerListaParticipantes());
    servidorSocket.emit(
      'nuevo_mensaje',
      crearMensajeSistema(`${participanteSaliente.nombre} salió del chat.`)
    );
  });
});

// Pongo en marcha mi servidor HTTP en el puerto configurado.
servidorHttp.listen(PUERTO, () => {
  console.log(`Servidor de chat escuchando en el puerto ${PUERTO}`);
});
