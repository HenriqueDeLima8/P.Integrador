const express = require("express");
const Usuario = require("../controllers/usuarioController");
const Denuncia = require("../controllers/denunciaController");
const Relatorio = require("../controllers/relatorioController");
const {
  autenticar,
  exigirAdministrador,
} = require("../middlewares/autenticacao");
const { rotaAssincrona } = require("../utils/rotaAssincrona");

const rotas = express.Router();
rotas.use(autenticar, exigirAdministrador);
rotas.get("/users", rotaAssincrona(Usuario.listar));
rotas.patch("/users/:id", rotaAssincrona(Usuario.alterarStatus));
rotas.delete("/users/:id", rotaAssincrona(Usuario.excluir));
rotas.get("/reports", rotaAssincrona(Denuncia.listar));
rotas.patch("/reports/:id", rotaAssincrona(Denuncia.alterarStatus));
rotas.get("/stats", rotaAssincrona(Relatorio.obterResumoAdministrativo));
module.exports = rotas;
