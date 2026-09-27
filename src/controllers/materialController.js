const Material = require("../models/materialModel");

async function listar(requisicao, resposta) {
  const materiais = await Material.listar({
    busca: requisicao.query.search,
    categoria: requisicao.query.category,
    localizacao: requisicao.query.location,
    condicao: requisicao.query.condition,
    doadorId: requisicao.query.donor,
  });
  resposta.json(materiais);
}

async function obter(requisicao, resposta) {
  const material = await Material.buscarPorId(requisicao.params.id);
  if (!material)
    return resposta.status(404).json({ error: "Material não encontrado." });
  resposta.json(material);
}

async function criar(requisicao, resposta) {
  const corpo = requisicao.body;
  if (
    !corpo.title ||
    !corpo.author ||
    !corpo.category_id ||
    !corpo.item_condition ||
    !corpo.location ||
    !corpo.description
  ) {
    return resposta
      .status(400)
      .json({ error: "Preencha os dados obrigatórios do material." });
  }
  const id = await Material.criar({
    doadorId: requisicao.usuario.id,
    categoriaId: corpo.category_id,
    titulo: corpo.title,
    autor: corpo.author,
    condicao: corpo.item_condition,
    localizacao: corpo.location,
    descricao: corpo.description,
    informacoesAdicionais: corpo.additional_info,
    imagemUrl: corpo.image_url,
  });
  resposta.status(201).json({ id });
}

async function atualizar(requisicao, resposta) {
  const camposPermitidos = [
    "title",
    "author",
    "category_id",
    "item_condition",
    "location",
    "description",
    "additional_info",
    "image_url",
    "status",
  ];
  const campos = Object.fromEntries(
    camposPermitidos
      .filter((nome) => requisicao.body[nome] !== undefined)
      .map((nome) => [nome, requisicao.body[nome]]),
  );
  if (!Object.keys(campos).length) {
    return resposta.status(400).json({ error: "Nenhuma alteração informada." });
  }
  const alterados = await Material.atualizar(
    requisicao.params.id,
    requisicao.usuario.id,
    campos,
  );
  if (!alterados)
    return resposta.status(404).json({ error: "Material não encontrado." });
  resposta.json({ ok: true });
}

async function remover(requisicao, resposta) {
  const alterados = await Material.remover(
    requisicao.params.id,
    requisicao.usuario.id,
    requisicao.usuario.perfil,
  );
  if (!alterados)
    return resposta.status(404).json({ error: "Material não encontrado." });
  resposta.status(204).end();
}

module.exports = { listar, obter, criar, atualizar, remover };
