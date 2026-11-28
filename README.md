# Trabajo práctico 04

Aplicación web para consultar mascotas en adopción y agregar registros temporales mediante un formulario.
Implementada con Express, EJS y `express-ejs-layouts`, como parte del curso de Desarrollo back-end con Node.js.

## Descripción

El sitio muestra un catálogo de mascotas leído desde un archivo JSON, permite ver el detalle de cada una
y cargar nuevas mascotas con validación mínima. Los registros nuevos viven solo en memoria: se agregan
al arreglo que ya estaba en el servidor y desaparecen cuando el proceso se reinicia. El archivo JSON
nunca se modifica.

## Instalación

```bash
git clone https://github.com/cristiancasashomeoffice-code/tp-04-mascotas-ejs.git
cd tp-04-mascotas-ejs
npm install
```

Dependencias: `express`, `ejs` y `express-ejs-layouts`. El proyecto usa CommonJS (`"type": "commonjs"`).

## Ejecución

```bash
npm start
```

La aplicación queda disponible en `http://localhost:3000`. También se puede cambiar el puerto con la
variable de entorno `PORT`.

Para verificar la sintaxis de los archivos del servidor:

```bash
npm run check
```

## Páginas y rutas

| Ruta | Método | Resultado |
|---|---|---|
| `/` | GET | Página inicial con título, explicación y enlace al catálogo |
| `/mascotas` | GET | Listado de mascotas en tarjetas (o mensaje de estado vacío) |
| `/mascotas/nueva` | GET | Formulario para agregar una mascota |
| `/mascotas/:id` | GET | Detalle de una mascota; 404 HTML si el ID no existe |
| `/mascotas` | POST | Valida, agrega en memoria y redirige a `/mascotas` |

`GET /mascotas/nueva` se declara antes que `GET /mascotas/:id` para que la palabra "nueva" no se
interprete como un identificador.

## Estructura de vistas

- **Layout** (`views/layouts/main.ejs`): es el molde común. Contiene el `<!doctype html>`, el idioma
  español, la codificación, el viewport, el título dinámico escapado, el enlace al CSS, el encabezado,
  el `<main>` con `<%- body %>` y el pie, además de la referencia al JavaScript estático.
- **Vista**: es el contenido propio de cada página (`inicio.ejs`, `mascotas/lista.ejs`,
  `mascotas/detalle.ejs`, `mascotas/nueva.ejs`, `no-encontrado.ejs`). Se renderiza dentro del layout
  mediante `<%- body %>`.
- **Parcial**: es un fragmento reutilizable (`partials/encabezado.ejs` y `partials/pie.ejs`) que se
  incluye en el layout con `<%- include(...) %>`. El encabezado tiene la navegación y el pie aparece en
  todas las páginas.

Los datos de las mascotas se muestran con `<%= ... %>`, que escapa el contenido. La salida sin escapar
(`<%- ... %>`) se reserva para el cuerpo del layout y para includes controlados por la aplicación.

### Datos enviados a una vista con `res.render`

`res.render("vista", { clave: valor })` combina una plantilla EJS con un objeto de datos. Ese objeto
queda disponible dentro de la vista con los nombres de sus claves. Por ejemplo, el listado recibe
`{ mascotas }` y la vista recorre ese arreglo con `mascotas.forEach(...)`; el detalle recibe
`{ mascota }`; el formulario recibe `estados`, `errores` y `valores` para poder conservar lo ingresado
cuando hay un error. El layout recibe además `titulo` mediante `res.locals`, por lo que todas las vistas
pueden usar el mismo título base.

## Recursos estáticos

Se sirven desde `public/` con `express.static(path.join(__dirname, "..", "public"))`. Por eso las URLs
en el HTML son `/css/estilos.css`, `/img/mascota.svg` y `/js/app.js`, sin escribir `/public`.

- `public/css/estilos.css`: tipografía y colores, contenedor de ancho limitado, navegación, grilla
  adaptable, tarjetas, formulario, botón principal, mensaje de error y estilo visible de foco.
- `public/img/mascota.svg`: ilustración local propia, sin enlaces externos.
- `public/js/app.js`: incluye un mensaje en la consola del navegador.

## Formulario

El formulario usa `<form action="/mascotas" method="post">` y controles con `id` y `name` para nombre,
especie, edad, estado y descripción. El estado es un `select` con los tres valores permitidos
(`En adopción`, `Reservada`, `Adoptada`).

El recorrido es el siguiente:

1. `POST /mascotas` lee `req.body` (gracias a `express.urlencoded`) y limpia los espacios.
2. Convierte la edad a número y comprueba que los campos estén completos y que la edad sea un entero
   mayor o igual a cero.
3. Si hay errores, responde **400** y vuelve a renderizar el formulario con un mensaje `role="alert"`
   y los valores ingresados, para que el usuario no tenga que recargarlos.
4. Si todo está bien, genera un ID nuevo, asigna `/img/mascota.svg`, agrega el objeto al arreglo en
   memoria y responde **302** con `res.redirect("/mascotas")`.
5. El navegador sigue la redirección con un `GET /mascotas`, que muestra la nueva tarjeta.

`express.urlencoded({ extended: false })` es el middleware que convierte el cuerpo de un formulario
HTML (`application/x-www-form-urlencoded`) en `req.body`, para poder leer los campos enviados.

## Persistencia de los datos

No hay persistencia. Los datos iniciales se leen una sola vez desde `datos/mascotas.json` con
`fs.readFileSync` + `JSON.parse`, y el servidor recién empieza a escuchar después de esa lectura
exitosa. El nuevo registro se agrega solo al arreglo de memoria (`mascotas.push(...)`).

Por eso, al reiniciar el proceso con `npm start`, el arreglo se reconstruye desde el JSON original y la
mascota agregada desaparece: nunca se escribió en el archivo. Esto es intencional y está fuera del
alcance de la unidad (no se evalúa base de datos ni persistencia).
