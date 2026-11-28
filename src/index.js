const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const path = require("path");

const { leerMascotas } = require("./archivos");

const app = express();
const PUERTO = process.env.PORT || 3000;

const ESTADOS = ["En adopción", "Reservada", "Adoptada"];
const mascotaImagen = "/img/mascota.svg";

// La carga de datos es sincrónica: si falla, el proceso termina y nunca se abre el servidor.
const mascotas = leerMascotas();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "views"));
app.use(expressLayouts);
app.set("layout", "layouts/main");
app.use(express.static(path.join(__dirname, "..", "public")));
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  res.locals.titulo = "Mascotas en adopción";
  next();
});

app.get("/", (req, res) => {
  res.render("inicio");
});

app.get("/mascotas", (req, res) => {
  res.render("mascotas/lista", { mascotas });
});

// Importante: esta ruta va antes que /mascotas/:id para que "nueva" no se trate como un ID.
app.get("/mascotas/nueva", (req, res) => {
  res.render("mascotas/nueva", {
    estados: ESTADOS,
    errores: [],
    valores: { nombre: "", especie: "", edad: "", estado: "", descripcion: "" }
  });
});

app.get("/mascotas/:id", (req, res) => {
  const id = Number(req.params.id);
  const mascota = mascotas.find((item) => item.id === id);

  if (!mascota) {
    res.status(404).render("no-encontrado", { id: req.params.id });
    return;
  }

  res.render("mascotas/detalle", { mascota });
});

app.post("/mascotas", (req, res) => {
  const cuerpo = req.body || {};
  const valores = {
    nombre: typeof cuerpo.nombre === "string" ? cuerpo.nombre.trim() : "",
    especie: typeof cuerpo.especie === "string" ? cuerpo.especie.trim() : "",
    edad: typeof cuerpo.edad === "string" ? cuerpo.edad.trim() : "",
    estado: typeof cuerpo.estado === "string" ? cuerpo.estado.trim() : "",
    descripcion: typeof cuerpo.descripcion === "string" ? cuerpo.descripcion.trim() : ""
  };

  const edad = Number(valores.edad);
  const errores = [];

  if (!valores.nombre) errores.push("El nombre es obligatorio.");
  if (!valores.especie) errores.push("La especie es obligatoria.");
  if (valores.edad === "" || !Number.isFinite(edad) || edad < 0 || !Number.isInteger(edad)) {
    errores.push("La edad debe ser un número entero mayor o igual a cero.");
  }
  if (!ESTADOS.includes(valores.estado)) errores.push("Elegí un estado válido.");
  if (!valores.descripcion) errores.push("La descripción es obligatoria.");

  if (errores.length > 0) {
    res.status(400).render("mascotas/nueva", { estados: ESTADOS, errores, valores });
    return;
  }

  const nuevoId = mascotas.reduce((max, item) => Math.max(max, item.id), 0) + 1;

  mascotas.push({
    id: nuevoId,
    nombre: valores.nombre,
    especie: valores.especie,
    edad,
    descripcion: valores.descripcion,
    estado: valores.estado,
    imagen: mascotaImagen
  });

  res.redirect("/mascotas");
});

app.listen(PUERTO, () => {
  console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
});
