const Categoria = require("../models/categoriaModel");

async function listar(requisicao, resposta) {
  resposta.json(await Categoria.listarAtivas());
}

async function criar(requisicao, resposta) {
  const nome = String(requisicao.body.name || "").trim();
  if (!nome)
    return resposta.status(400).json({ error: "Informe o nome da categoria." });
  const id = await Categoria.criar(nome);
  resposta.status(201).json({ id, name: nome });
}

module.exports = { listar, criar };
