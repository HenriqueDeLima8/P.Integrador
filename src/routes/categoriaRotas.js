const express = require("express");
const controlador = require("../controllers/categoriaController");
const {
  autenticar,
  exigirAdministrador,
} = require("../middlewares/autenticacao");
const { rotaAssincrona } = require("../utils/rotaAssincrona");

const rotas = express.Router();
rotas.get("/", rotaAssincrona(controlador.listar));
rotas.post(
  "/",
  autenticar,
  exigirAdministrador,
  rotaAssincrona(controlador.criar),
);
module.exports = rotas;
