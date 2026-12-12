// Importo los hooks de React, mis componentes y la conexión Socket.IO tipada.
import { useEffect, useState } from 'react';
import { PantallaIngreso } from './componentes/PantallaIngreso';
import { SalaChat } from './componentes/SalaChat';
import { conexionSocket } from './servicios/conexionSocket';
import { MensajeChat, Participante } from './tipos/chat';

// Exporto mi componente raíz que coordina los eventos en tiempo real y el estado del chat.
export function Aplicacion() {
  // Mantengo el estado de conexión, el ingreso del usuario y los datos de la sala.
  const [estaConectado, establecerEstaConectado] = useState(
    conexionSocket.connected
  );
  const [miIdentificador, establecerMiIdentificador] = useState(
    conexionSocket.id || ''
  );
  const [miNombre, establecerMiNombre] = useState('');
  const [dentroDeSala, establecerDentroDeSala] = useState(false);
  const [participantes, establecerParticipantes] = useState<Participante[]>([]);
  const [mensajes, establecerMensajes] = useState<MensajeChat[]>([]);
  const [personaEscribiendo, establecerPersonaEscribiendo] = useState('');
  const [motivoError, establecerMotivoError] = useState('');
  const [procesandoIngreso, establecerProcesandoIngreso] = useState(false);

  // Suscribo todos los oyentes de Socket.IO al montar mi aplicación y los limpio al desmontar.
  useEffect(() => {
    // Registro cuando logro conectarme correctamente al servidor.
    function alConectar() {
      establecerEstaConectado(true);
      establecerMiIdentificador(conexionSocket.id || '');
      establecerMotivoError('');
    }

    // Registro cuando pierdo la conexión con el servidor y reinicio el estado si estaba dentro.
    function alDesconectar() {
      establecerEstaConectado(false);
      establecerProcesandoIngreso(false);
      establecerPersonaEscribiendo('');
      establecerDentroDeSala((estabaDentro) => {
        if (estabaDentro) {
          establecerMotivoError(
            'Se perdió la conexión con el servidor. Vuelve a ingresar cuando se restablezca.'
          );
        }
        return false;
      });
    }

    // Muestro un aviso claro si el servidor todavía está apagado o inaccesible.
    function alFallarConexion() {
      establecerEstaConectado(false);
      establecerProcesandoIngreso(false);
      establecerMotivoError(
        'No pude conectarme con el servidor de chat. Verifica que esté encendido.'
      );
    }

    // Actualizo la lista de personas presentes en la sala.
    function alActualizarEstadoSala(listaParticipantes: Participante[]) {
      establecerParticipantes(listaParticipantes);
    }

    // Agrego cada nuevo mensaje recibido al historial visible.
    function alRecibirMensaje(nuevoMensaje: MensajeChat) {
      establecerMensajes((mensajesActuales) => [
        ...mensajesActuales,
        nuevoMensaje,
      ]);
    }

    // Muestro u oculto el aviso de que la otra persona está escribiendo.
    function alCambiarEscritura(datos: {
      nombre: string;
      estaEscribiendo: boolean;
    }) {
      establecerPersonaEscribiendo(datos.estaEscribiendo ? datos.nombre : '');
    }

    // Muestro el aviso enviado por el servidor cuando ya existen dos personas conectadas.
    function alLlenarseSala(mensaje: string) {
      establecerMotivoError(mensaje);
      establecerProcesandoIngreso(false);
    }

    // Conecto cada evento de Socket.IO con su función manejadora.
    conexionSocket.on('connect', alConectar);
    conexionSocket.on('disconnect', alDesconectar);
    conexionSocket.on('connect_error', alFallarConexion);
    conexionSocket.on('estado_sala', alActualizarEstadoSala);
    conexionSocket.on('nuevo_mensaje', alRecibirMensaje);
    conexionSocket.on('usuario_escribiendo', alCambiarEscritura);
    conexionSocket.on('sala_llena', alLlenarseSala);

    // Elimino los oyentes cuando el componente deja de renderizarse.
    return () => {
      conexionSocket.off('connect', alConectar);
      conexionSocket.off('disconnect', alDesconectar);
      conexionSocket.off('connect_error', alFallarConexion);
      conexionSocket.off('estado_sala', alActualizarEstadoSala);
      conexionSocket.off('nuevo_mensaje', alRecibirMensaje);
      conexionSocket.off('usuario_escribiendo', alCambiarEscritura);
      conexionSocket.off('sala_llena', alLlenarseSala);
    };
  }, []);

  // Solicito al servidor permiso para entrar con el nombre elegido por la persona.
  function manejarIntentarIngresar(nombre: string) {
    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) {
      establecerMotivoError('Necesito que escribas un nombre para entrar.');
      return;
    }

    establecerProcesandoIngreso(true);
    establecerMotivoError('');

    conexionSocket.emit('solicitar_ingreso', nombreLimpio, (respuesta) => {
      establecerProcesandoIngreso(false);

      if (!respuesta.aceptado) {
        establecerMotivoError(
          respuesta.motivo || 'No pude ingresar a la sala en este momento.'
        );
        return;
      }

      if (respuesta.participantes) {
        establecerParticipantes(respuesta.participantes);
      }

      establecerMiIdentificador(conexionSocket.id || '');
      establecerMiNombre(nombreLimpio);
      establecerMensajes([]);
      establecerDentroDeSala(true);
    });
  }

  // Envío un mensaje de chat al servidor para que lo comparta con la otra persona.
  function manejarEnviarMensaje(contenido: string) {
    conexionSocket.emit('enviar_mensaje', contenido);
  }

  // Notifico al servidor si la persona está escribiendo o dejó de hacerlo.
  function manejarNotificarEscritura(estaEscribiendo: boolean) {
    conexionSocket.emit('notificar_escritura', estaEscribiendo);
  }

  // Salgo voluntariamente de la sala y reinicio la conexión para liberar mi cupo al instante.
  function manejarSalirDeSala() {
    establecerDentroDeSala(false);
    establecerMiNombre('');
    establecerMensajes([]);
    establecerPersonaEscribiendo('');
    establecerMotivoError('');
    conexionSocket.disconnect();
    conexionSocket.connect();
  }

  // Muestro la pantalla de ingreso o la sala de chat según si ya entré.
  return (
    <main className="contenedor-principal">
      {dentroDeSala ? (
        <SalaChat
          miIdentificador={miIdentificador}
          miNombre={miNombre}
          participantes={participantes}
          mensajes={mensajes}
          personaEscribiendo={personaEscribiendo}
          alEnviarMensaje={manejarEnviarMensaje}
          alNotificarEscritura={manejarNotificarEscritura}
          alSalir={manejarSalirDeSala}
        />
      ) : (
        <PantallaIngreso
          estaConectado={estaConectado}
          participantes={participantes}
          motivoError={motivoError}
          procesandoIngreso={procesandoIngreso}
          alIntentarIngresar={manejarIntentarIngresar}
        />
      )}
    </main>
  );
}
