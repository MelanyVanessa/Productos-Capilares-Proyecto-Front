# Productos Capilares – Página (front-end)

Página web de la tienda de productos capilares, hecha con **HTML, CSS y JavaScript**.
Todos los datos vienen de la API (repositorio *Productos Capilares Proyecto API*) usando `fetch`.
El `localStorage` solo se usa para guardar el token de la sesión.

## Qué se puede hacer

- **Registrarse, iniciar sesión y cerrar sesión** (`index.html`).
- **El CRUD completo de productos** (`app.html`), con los 6 endpoints de la API:

| En la página | Endpoint |
|---|---|
| Ver la lista de productos | `GET /productos` |
| Botón **Ver** (detalle) y **Editar** (carga el formulario) | `GET /productos/:id` |
| Formulario **Agregar** | `POST /productos` |
| Formulario **Guardar cambios** | `PUT /productos/:id` |
| Cambiar el **stock** en la tabla (botón ✓) | `PATCH /productos/:id` |
| Botón **Borrar** | `DELETE /productos/:id` |

- Cada producto tiene **foto**: se ve en la lista y en el detalle. En el formulario se escribe el enlace de la foto y aparece una vista previa. Las fotos de los productos de ejemplo están en la carpeta `img/`.
- Cada petición protegida envía el token en el encabezado `Authorization: Bearer <token>`.
- Cuando la API responde errores (400), **cada mensaje aparece debajo de su campo**.
- Si el token vence (401), la página borra el token y vuelve al login.

## Cómo ejecutarlo

1. **Encender la API** (ver el README de la API): `npm start`, queda en `http://localhost:3000`.
   Si la API está en otra dirección, cambiarla en `js/config.js`.
2. **Abrir la página con un servidor local** (no funciona con doble clic en el archivo, porque los archivos JavaScript son módulos). Cualquiera de estas dos opciones:
   - En una terminal, dentro de esta carpeta: `npx http-server -p 5500` y abrir `http://localhost:5500`.
   - O en VS Code con la extensión Live Server: clic derecho en `index.html` → **Open with Live Server**.
3. Crear una cuenta, iniciar sesión y usar la tienda.

## Estructura

```
├── index.html            login y registro
├── app.html              el CRUD
├── css/
│   └── estilos.css
├── img/                  fotos de los productos (ilustraciones .svg)
└── js/
    ├── config.js         la URL de la API
    ├── sesion.js         guarda y borra el token
    ├── pages/            DOM y eventos
    │   ├── login.page.js     eventos de index.html
    │   ├── app.page.js       eventos de app.html
    │   └── formularios.js    mostrar y limpiar errores, avisos
    └── services/         aquí van todos los fetch
        ├── auth.service.js       /registro y /login
        └── productos.service.js  los 6 endpoints de /productos
```
