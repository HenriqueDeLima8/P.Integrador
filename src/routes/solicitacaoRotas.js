const express = require("express");
const controlador = require("../controllers/solicitacaoController");
const { autenticar } = require("../middlewares/autenticacao");
const { rotaAssincrona } = require("../utils/rotaAssincrona");

const rotas = express.Router();
rotas.get("/", autenticar, rotaAssincrona(controlador.listar));
rotas.patch("/:id", autenticar, rotaAssincrona(controlador.alterarStatus));
module.exports = rotas;
