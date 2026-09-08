function tratarErros(erro, requisicao, resposta, proximo) {
  console.error(erro);
  resposta.status(500).json({ error: "Não foi possível concluir a operação." });
}

module.exports = { tratarErros };
