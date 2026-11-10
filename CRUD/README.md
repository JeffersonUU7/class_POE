# CRUD de usuarios con Node.js y SQLite

Proyecto de TypeScript para crear, buscar, editar y eliminar usuarios. La página se sirve con Vite durante el desarrollo y se conecta a una API de Node.js que guarda los datos en SQLite.

## Requisitos

- Node.js 22.12 o superior
- npm

## Ejecutar en desarrollo

Abre PowerShell en esta carpeta y ejecuta:

```powershell
npm install
npm run dev
```

Ese comando inicia los dos procesos que necesita la aplicación:

- Vite sirve la página en `http://127.0.0.1:5173` (si el puerto está ocupado, Vite mostrará otro).
- Node.js ejecuta la API en `http://127.0.0.1:3001`.

El proxy de Vite envía las llamadas `/api` al servidor Node. No abras `index.html` directamente como archivo: la página necesita que estén encendidos ambos procesos.

## Usar las cuentas

1. Pulsa **Crear cuenta**, escribe un correo y una contraseña de 8 a 128 caracteres.
2. La cuenta se inicia automáticamente después de registrarse.
3. En otra visita, usa **Iniciar sesión** con esos mismos datos.
4. Pulsa **Cerrar sesión** al terminar.

Cada cuenta solo puede consultar y modificar sus propios usuarios. Las contraseñas no se guardan como texto: el servidor las transforma con `scrypt` y una sal aleatoria. La sesión usa una cookie `HttpOnly` y vence después de siete días.

## Búsqueda, páginas y CSV

- El campo de búsqueda revisa el nombre y el correo; la búsqueda se aplica en SQLite y empieza desde la primera página.
- Puedes mostrar 5, 10 o 20 resultados por página. Los botones **Anterior** y **Siguiente** recorren los resultados.
- **Exportar CSV** descarga todos los registros que coinciden con la búsqueda actual, no solo los que aparecen en la página abierta.

## Dónde se guardan los datos

- **SQLite del servidor:** `data/crud.sqlite`. Esta base es la fuente principal y está separada por cuenta.
- **IndexedDB del navegador:** guarda una copia de las páginas consultadas para poder mostrarlas si se pierde temporalmente la conexión. Después de una modificación se actualiza la copia; al cerrar sesión se borra la caché de esa cuenta.

IndexedDB no sustituye al servidor: si el servidor está desconectado se puede ver una copia anterior, pero no agregar, editar, borrar ni exportar datos. Los registros de la versión anterior del proyecto no se importan automáticamente a la nueva base; esta versión requiere que cada registro quede asociado a una cuenta.

## Compilar y ejecutar como versión final

```powershell
npm run build
npm start
```

Después abre `http://127.0.0.1:3001`. En este modo el servidor Node sirve tanto la página compilada como la API. La base `data/crud.sqlite` se crea automáticamente al iniciar por primera vez. Para otro puerto del servidor, configura la variable `PORT`.

## Organización del código

- `src/main.ts`: arranca la aplicación.
- `src/views/AuthView.ts`: muestra los formularios para entrar o crear una cuenta.
- `src/controllers/AuthController.ts`: inicia/cierra sesión y muestra la vista que corresponde.
- `src/views/UserView.ts`: maneja el formulario, la tabla, la búsqueda y la paginación.
- `src/controllers/UserController.ts`: coordina las acciones del CRUD y la exportación.
- `src/models/UserModel.ts`: llama a la API y consulta la copia guardada en IndexedDB si el servidor no responde.
- `src/services/Api.ts`: realiza las solicitudes HTTP y comunica los errores de la API.
- `src/services/AuthService.ts`: llamadas para registrar, iniciar, revisar y cerrar sesión.
- `src/services/IndexedDbCache.ts`: guarda y limpia páginas en IndexedDB.
- `server/index.ts`: API Node, autenticación, validación y consultas SQLite.

## Rutas principales de la API

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `GET /api/users?search=&page=&pageSize=`
- `GET /api/users/export?search=`
- `POST /api/users`, `PUT /api/users/:id`, `DELETE /api/users/:id`
