function rotaAssincrona(metodo) {
  return (requisicao, resposta, proximo) =>
    Promise.resolve(metodo(requisicao, resposta, proximo)).catch(proximo);
}

module.exports = { rotaAssincrona };
