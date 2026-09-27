const Relatorio = require("../models/relatorioModel");

async function obterResumoPublico(requisicao, resposta) {
  resposta.json(await Relatorio.obterResumoPublico());
}

async function obterResumoAdministrativo(requisicao, resposta) {
  resposta.json(await Relatorio.obterResumoAdministrativo());
}

module.exports = { obterResumoPublico, obterResumoAdministrativo };
