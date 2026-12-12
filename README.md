# Chat en Tiempo Real para Dos Personas

Aplicación de chat privado en tiempo real construida con **React**, **TypeScript** y **Socket.IO**, con un límite estricto de **2 personas conectadas** en una sala única global. Todo el código y los comentarios están escritos en español.

## Estructura del proyecto

- `servidor/`: Servidor Node.js + Express + Socket.IO en TypeScript (se despliega en Render o Railway porque Vercel usa funciones serverless y no mantiene conexiones WebSocket persistentes).
- `cliente/`: Aplicación web en React + Vite + TypeScript + `socket.io-client` (lista para desplegar en Vercel).

## 1. Ejecutar en local

### Servidor

```powershell
cd D:\chat-dos-personas\servidor
copy .env.example .env
npm install
npm run desarrollo
```

El servidor quedará escuchando en `http://localhost:3001`.

### Cliente

En otra terminal:

```powershell
cd D:\chat-dos-personas\cliente
copy .env.example .env
npm install
npm run desarrollo
```

Abre `http://localhost:5173` en dos pestañas o navegadores distintos para probar la conversación. Si abres una tercera pestaña, el servidor bloqueará el ingreso mostrando que la sala está completa (`2 / 2`).

## 2. Subir a GitHub

```powershell
cd D:\chat-dos-personas
git init
git add .
git commit -m "Creo proyecto inicial de chat para dos personas en español"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git push -u origin main
```

## 3. Desplegar el servidor (Render o Railway)

1. Crea un nuevo servicio web conectado a tu repositorio de GitHub.
2. Configura la carpeta raíz (**Root Directory**) en `servidor`.
3. Comando de compilación (**Build Command**): `npm install && npm run compilar`
4. Comando de inicio (**Start Command**): `npm run iniciar`
5. Variable de entorno:
   - `ORIGEN_CLIENTE`: la URL de tu frontend en Vercel (por ejemplo `https://tu-chat.vercel.app`). Si quieres permitir pruebas locales y producción a la vez, sepáralas por coma: `http://localhost:5173,https://tu-chat.vercel.app`.

## 4. Desplegar el cliente en Vercel

1. Importa tu repositorio de GitHub en Vercel.
2. Configura **Root Directory** como `cliente`.
3. **Build Command**: `npm run compilar`
4. **Output Directory**: `dist`
5. Agrega la variable de entorno:
   - `VITE_URL_SERVIDOR`: la URL pública de tu servidor desplegado en Render o Railway (por ejemplo `https://tu-servidor.onrender.com`).
6. Haz clic en **Deploy** y actualiza `ORIGEN_CLIENTE` en el servidor si aún no habías agregado la URL final de Vercel.
