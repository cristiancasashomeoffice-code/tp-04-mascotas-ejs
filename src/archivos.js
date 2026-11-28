const fs = require("fs");
const path = require("path");

const RUTA_DATOS = path.join(__dirname, "..", "datos", "mascotas.json");

function leerMascotas() {
  const contenido = fs.readFileSync(RUTA_DATOS, "utf-8");
  const mascotas = JSON.parse(contenido);

  if (!Array.isArray(mascotas)) {
    throw new Error("El archivo de datos debe contener un arreglo de mascotas");
  }

  return mascotas;
}

module.exports = { leerMascotas };
