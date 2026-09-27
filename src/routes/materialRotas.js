const express = require("express");
const controlador = require("../controllers/materialController");
const Solicitacao = require("../controllers/solicitacaoController");
const { autenticar } = require("../middlewares/autenticacao");
const { rotaAssincrona } = require("../utils/rotaAssincrona");

const rotas = express.Router();
rotas.get("/", rotaAssincrona(controlador.listar));
rotas.get("/:id", rotaAssincrona(controlador.obter));
rotas.post("/", autenticar, rotaAssincrona(controlador.criar));
rotas.patch("/:id", autenticar, rotaAssincrona(controlador.atualizar));
rotas.delete("/:id", autenticar, rotaAssincrona(controlador.remover));
rotas.post("/:id/requests", autenticar, rotaAssincrona(Solicitacao.criar));
module.exports = rotas;
