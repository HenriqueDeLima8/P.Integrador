const Usuario = require("../models/usuarioModel");

async function obterAtual(requisicao, resposta) {
  const usuario = await Usuario.buscarPorId(requisicao.usuario.id);
  resposta.json(usuario);
}

async function obterPerfil(requisicao, resposta) {
  const usuario = await Usuario.buscarPerfilPublico(requisicao.params.id);
  if (!usuario)
    return resposta.status(404).json({ error: "Usuário não encontrado." });
  resposta.json(usuario);
}

async function listar(requisicao, resposta) {
  const usuarios = await Usuario.listar({
    busca: requisicao.query.search,
    perfil: requisicao.query.type,
    status: requisicao.query.status,
  });
  resposta.json(usuarios);
}

async function alterarStatus(requisicao, resposta) {
  const { status } = requisicao.body;
  if (!["ativo", "bloqueado"].includes(status)) {
    return resposta.status(400).json({ error: "Status inválido." });
  }
  await Usuario.atualizarStatus(requisicao.params.id, status);
  resposta.json({ ok: true });
}

async function excluir(requisicao, resposta) {
  if (Number(requisicao.params.id) === requisicao.usuario.id) {
    return resposta
      .status(400)
      .json({ error: "Você não pode excluir sua conta administrativa." });
  }
  await Usuario.excluir(requisicao.params.id);
  resposta.status(204).end();
}

module.exports = { obterAtual, obterPerfil, listar, alterarStatus, excluir };
