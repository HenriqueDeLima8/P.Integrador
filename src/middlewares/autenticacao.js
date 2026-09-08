const { validarToken } = require("../services/tokenService");

function autenticar(requisicao, resposta, proximo) {
  try {
    const token = (requisicao.headers.authorization || "").replace(
      /^Bearer /,
      "",
    );
    requisicao.usuario = validarToken(token);
    proximo();
  } catch {
    resposta.status(401).json({ error: "Faça login para continuar." });
  }
}

function exigirAdministrador(requisicao, resposta, proximo) {
  if (requisicao.usuario.perfil !== "admin") {
    return resposta
      .status(403)
      .json({ error: "Acesso de administrador necessário." });
  }
  proximo();
}

module.exports = { autenticar, exigirAdministrador };
