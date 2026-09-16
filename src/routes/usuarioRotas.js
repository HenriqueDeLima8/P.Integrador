const express = require("express");
const controlador = require("../controllers/usuarioController");
const { autenticar } = require("../middlewares/autenticacao");
const { rotaAssincrona } = require("../utils/rotaAssincrona");

const rotas = express.Router();
rotas.get("/me", autenticar, rotaAssincrona(controlador.obterAtual));
rotas.get("/users/:id", rotaAssincrona(controlador.obterPerfil));
module.exports = rotas;
