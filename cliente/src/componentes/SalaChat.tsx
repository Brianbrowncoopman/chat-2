// Importo los hooks de React y los tipos necesarios para mostrar la conversación.
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { MensajeChat, Participante } from '../tipos/chat';

// Defino las propiedades que recibo desde mi componente principal.
interface PropiedadesSalaChat {
  miIdentificador: string;
  miNombre: string;
  participantes: Participante[];
  mensajes: MensajeChat[];
  personaEscribiendo: string;
  alEnviarMensaje: (contenido: string) => void;
  alNotificarEscritura: (estaEscribiendo: boolean) => void;
  alSalir: () => void;
}

// Exporto el componente principal de la sala donde conversan las dos personas.
export function SalaChat({
  miIdentificador,
  miNombre,
  participantes,
  mensajes,
  personaEscribiendo,
  alEnviarMensaje,
  alNotificarEscritura,
  alSalir,
}: PropiedadesSalaChat) {
  // Guardo en el estado el texto que estoy redactando antes de enviarlo.
  const [textoMensaje, establecerTextoMensaje] = useState('');

  // Uso referencias para hacer desplazamiento automático al final y controlar el temporizador de escritura.
  const referenciaFinMensajes = useRef<HTMLDivElement | null>(null);
  const referenciaTemporizador = useRef<number | null>(null);

  // Busco a la otra persona conectada comparando su identificador de socket con el mío.
  const otraPersona = participantes.find(
    (participante) => participante.identificador !== miIdentificador
  );

  // Desplazo la vista automáticamente cada vez que llega un mensaje nuevo.
  useEffect(() => {
    referenciaFinMensajes.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes, personaEscribiendo]);

  // Limpio cualquier temporizador pendiente si abandono el componente.
  useEffect(() => {
    return () => {
      if (referenciaTemporizador.current !== null) {
        window.clearTimeout(referenciaTemporizador.current);
      }
    };
  }, []);

  // Actualizo el texto redactado y aviso a la otra persona que estoy escribiendo.
  function manejarCambioTexto(evento: ChangeEvent<HTMLInputElement>) {
    const nuevoTexto = evento.target.value;
    establecerTextoMensaje(nuevoTexto);

    alNotificarEscritura(nuevoTexto.trim().length > 0);

    if (referenciaTemporizador.current !== null) {
      window.clearTimeout(referenciaTemporizador.current);
    }

    referenciaTemporizador.current = window.setTimeout(() => {
      alNotificarEscritura(false);
    }, 1500);
  }

  // Envío el mensaje al servidor y limpio tanto la caja de texto como el indicador de escritura.
  function manejarEnvioMensaje(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const mensajeLimpio = textoMensaje.trim();
    if (!mensajeLimpio) {
      return;
    }

    alEnviarMensaje(mensajeLimpio);
    alNotificarEscritura(false);
    establecerTextoMensaje('');

    if (referenciaTemporizador.current !== null) {
      window.clearTimeout(referenciaTemporizador.current);
      referenciaTemporizador.current = null;
    }
  }

  // Renderizo la interfaz completa del chat con cabecera, historial y barra de envío.
  return (
    <section className="contenedor-chat">
      <header className="encabezado-chat">
        <div className="datos-sala">
          <h1>Chat Privado</h1>
          <p className="estado-compania">
            {otraPersona ? (
              <>
                Conversando como <strong>{miNombre}</strong> con{' '}
                <strong>{otraPersona.nombre}</strong>
              </>
            ) : (
              <>
                Conectado como <strong>{miNombre}</strong> — Esperando a la
                segunda persona...
              </>
            )}
          </p>
        </div>

        <div className="acciones-encabezado">
          <span className="insignia-cupo">{participantes.length} / 2</span>
          <button type="button" className="boton-salir" onClick={alSalir}>
            Salir
          </button>
        </div>
      </header>

      <div className="lista-mensajes">
        {mensajes.length === 0 ? (
          <p className="mensaje-vacio">
            Todavía no hay mensajes. ¡Escribe el primero para comenzar!
          </p>
        ) : (
          mensajes.map((mensaje) => {
            if (mensaje.esSistema) {
              return (
                <div key={mensaje.identificador} className="mensaje-sistema">
                  <span>{mensaje.contenido}</span>
                </div>
              );
            }

            const esMio = mensaje.identificadorAutor === miIdentificador;

            return (
              <article
                key={mensaje.identificador}
                className={`fila-mensaje ${
                  esMio ? 'mensaje-propio' : 'mensaje-ajeno'
                }`}
              >
                <div className="burbuja-mensaje">
                  <div className="metadatos-mensaje">
                    <span className="autor-mensaje">
                      {esMio ? 'Tú' : mensaje.autor}
                    </span>
                    <span className="hora-mensaje">{mensaje.hora}</span>
                  </div>
                  <p className="texto-mensaje">{mensaje.contenido}</p>
                </div>
              </article>
            );
          })
        )}

        {personaEscribiendo && (
          <p className="aviso-escribiendo">
            {personaEscribiendo} está escribiendo...
          </p>
        )}

        <div ref={referenciaFinMensajes} />
      </div>

      <form className="formulario-mensaje" onSubmit={manejarEnvioMensaje}>
        <input
          type="text"
          maxLength={1000}
          placeholder="Escribe un mensaje aquí..."
          value={textoMensaje}
          onChange={manejarCambioTexto}
          autoFocus
        />
        <button
          type="submit"
          className="boton-primario"
          disabled={!textoMensaje.trim()}
        >
          Enviar
        </button>
      </form>
    </section>
  );
}
