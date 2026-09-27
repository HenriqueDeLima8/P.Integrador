const Material = require("../models/materialModel");
const Solicitacao = require("../models/solicitacaoModel");

async function criar(requisicao, resposta) {
  const material = await Material.buscarDisponibilidade(requisicao.params.id);
  if (!material || material.status !== "disponivel") {
    return resposta.status(409).json({ error: "Material indisponível." });
  }
  if (material.donor_id === requisicao.usuario.id) {
    return resposta
      .status(400)
      .json({ error: "Você não pode solicitar seu próprio material." });
  }
  try {
    const id = await Solicitacao.criar(
      requisicao.params.id,
      requisicao.usuario.id,
    );
    resposta.status(201).json({ id });
  } catch (erro) {
    if (erro.code === "ER_DUP_ENTRY") {
      return resposta
        .status(409)
        .json({ error: "Você já solicitou este material." });
    }
    throw erro;
  }
}

async function listar(requisicao, resposta) {
  const recebidas = requisicao.query.mode === "donations";
  resposta.json(await Solicitacao.listar(requisicao.usuario.id, recebidas));
}

async function alterarStatus(requisicao, resposta) {
  const { status } = requisicao.body;
  if (!["aceita", "recusada", "concluida", "cancelada"].includes(status)) {
    return resposta.status(400).json({ error: "Status inválido." });
  }
  const alteradas = await Solicitacao.atualizarStatus(
    requisicao.params.id,
    requisicao.usuario.id,
    status,
  );
  if (!alteradas)
    return resposta.status(404).json({ error: "Solicitação não encontrada." });
  resposta.json({ ok: true });
}

module.exports = { criar, listar, alterarStatus };
