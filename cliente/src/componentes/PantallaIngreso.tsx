// Importo los hooks de React y los tipos necesarios para mi pantalla de ingreso.
import { FormEvent, useState } from 'react';
import { Participante } from '../tipos/chat';

// Defino las propiedades que recibo desde mi componente principal.
interface PropiedadesPantallaIngreso {
  estaConectado: boolean;
  participantes: Participante[];
  motivoError: string;
  procesandoIngreso: boolean;
  alIntentarIngresar: (nombre: string) => void;
}

// Exporto el componente donde solicito el nombre antes de entrar al chat de dos personas.
export function PantallaIngreso({
  estaConectado,
  participantes,
  motivoError,
  procesandoIngreso,
  alIntentarIngresar,
}: PropiedadesPantallaIngreso) {
  // Guardo en el estado local el nombre que la persona escribe en el formulario.
  const [nombreIngresado, establecerNombreIngresado] = useState('');

  // Calculo si la sala ya alcanzó su capacidad máxima de dos participantes.
  const salaCompleta = participantes.length >= 2;

  // Manejo el envío del formulario evitando recargar la página.
  function manejarEnvioFormulario(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!estaConectado || salaCompleta || procesandoIngreso) {
      return;
    }
    alIntentarIngresar(nombreIngresado);
  }

  // Renderizo la tarjeta de bienvenida con el estado actual de conexión y cupos.
  return (
    <section className="tarjeta-ingreso">
      <header className="encabezado-ingreso">
        <span
          className={`indicador-conexion ${
            estaConectado ? 'en-linea' : 'desconectado'
          }`}
        >
          {estaConectado
            ? 'Conectado al servidor'
            : 'Conectando con el servidor...'}
        </span>
        <h1>Chat para Dos</h1>
        <p className="subtitulo-ingreso">
          Conversación privada en tiempo real con un límite estricto de dos
          personas.
        </p>
      </header>

      <div className="resumen-cupos">
        <span>Personas en la sala:</span>
        <strong>{participantes.length} / 2</strong>
      </div>

      <form className="formulario-ingreso" onSubmit={manejarEnvioFormulario}>
        <label htmlFor="campo-nombre">Tu nombre o apodo</label>
        <input
          id="campo-nombre"
          type="text"
          maxLength={25}
          placeholder="Ej: Sofía"
          value={nombreIngresado}
          onChange={(evento) => establecerNombreIngresado(evento.target.value)}
          disabled={!estaConectado || salaCompleta || procesandoIngreso}
          autoFocus
        />

        <button
          type="submit"
          className="boton-primario"
          disabled={
            !estaConectado ||
            salaCompleta ||
            procesandoIngreso ||
            !nombreIngresado.trim()
          }
        >
          {procesandoIngreso
            ? 'Ingresando...'
            : salaCompleta
            ? 'Sala completa (2/2)'
            : 'Entrar al chat'}
        </button>
      </form>

      {salaCompleta && !motivoError && (
        <p className="aviso-error">
          Ya hay dos personas conversando en este momento. Espera a que una
          salga para ingresar.
        </p>
      )}

      {motivoError && <p className="aviso-error">{motivoError}</p>}
    </section>
  );
}
