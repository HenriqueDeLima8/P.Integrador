const express = require("express");
const controlador = require("../controllers/autenticacaoController");
const { rotaAssincrona } = require("../utils/rotaAssincrona");

const rotas = express.Router();
rotas.post("/register", rotaAssincrona(controlador.cadastrar));
rotas.post("/login", rotaAssincrona(controlador.entrar));
rotas.get("/setup-status", rotaAssincrona(controlador.verificarConfiguracao));
rotas.post("/setup-admin", rotaAssincrona(controlador.configurarAdministrador));
module.exports = rotas;
