const Denuncia = require("../models/denunciaModel");

async function criar(requisicao, resposta) {
  const {
    reported_user_id: usuarioDenunciadoId,
    material_id: materialId,
    reason: motivo,
  } = requisicao.body;
  if (!motivo || (!usuarioDenunciadoId && !materialId)) {
    return resposta.status(400).json({ error: "Informe o alvo e o motivo." });
  }
  const id = await Denuncia.criar({
    denuncianteId: requisicao.usuario.id,
    usuarioDenunciadoId,
    materialId,
    motivo,
  });
  resposta.status(201).json({ id });
}

async function listar(requisicao, resposta) {
  resposta.json(await Denuncia.listar());
}

async function alterarStatus(requisicao, resposta) {
  const { status } = requisicao.body;
  if (!["resolvida", "arquivada"].includes(status)) {
    return resposta.status(400).json({ error: "Status inválido." });
  }
  await Denuncia.atualizarStatus(requisicao.params.id, status);
  resposta.json({ ok: true });
}

module.exports = { criar, listar, alterarStatus };
