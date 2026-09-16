const bcrypt = require("bcryptjs");
const Usuario = require("../models/usuarioModel");
const { gerarToken } = require("../services/tokenService");

function respostaDaSessao(usuario) {
  const dadosPublicos = {
    id: usuario.id,
    name: usuario.name,
    email: usuario.email,
    location: usuario.location,
    role: usuario.role,
  };
  return { token: gerarToken(dadosPublicos), user: dadosPublicos };
}

async function cadastrar(requisicao, resposta) {
  const {
    name: nome,
    email,
    password: senha,
    location: localizacao,
    role: perfil,
  } = requisicao.body;
  if (
    !nome ||
    !email ||
    !senha ||
    !localizacao ||
    !["doador", "solicitante"].includes(perfil)
  ) {
    return resposta
      .status(400)
      .json({ error: "Preencha todos os campos corretamente." });
  }
  if (senha.length < 6) {
    return resposta
      .status(400)
      .json({ error: "A senha deve ter ao menos 6 caracteres." });
  }
  const emailNormalizado = email.toLowerCase();
  const senhaHash = await bcrypt.hash(senha, 12);
  try {
    const id = await Usuario.criar({
      nome,
      email: emailNormalizado,
      senhaHash,
      localizacao,
      perfil,
    });
    resposta
      .status(201)
      .json(
        respostaDaSessao({
          id,
          name: nome,
          email: emailNormalizado,
          location: localizacao,
          role: perfil,
        }),
      );
  } catch (erro) {
    if (erro.code === "ER_DUP_ENTRY") {
      return resposta.status(409).json({ error: "E-mail já cadastrado." });
    }
    throw erro;
  }
}

async function verificarConfiguracao(requisicao, resposta) {
  const quantidade = await Usuario.contarAdministradores();
  resposta.json({ setupRequired: quantidade === 0 });
}

async function configurarAdministrador(requisicao, resposta) {
  const {
    name: nome,
    email,
    password: senha,
    location: localizacao,
  } = requisicao.body;
  if (!nome || !email || !localizacao || !senha || senha.length < 6) {
    return resposta
      .status(400)
      .json({
        error: "Preencha os dados e use uma senha com pelo menos 6 caracteres.",
      });
  }
  const emailNormalizado = email.toLowerCase();
  const senhaHash = await bcrypt.hash(senha, 12);
  const id = await Usuario.criarPrimeiroAdministrador({
    nome,
    email: emailNormalizado,
    senhaHash,
    localizacao,
  });
  if (!id) {
    return resposta
      .status(409)
      .json({ error: "A configuração inicial já foi concluída." });
  }
  resposta
    .status(201)
    .json(
      respostaDaSessao({
        id,
        name: nome,
        email: emailNormalizado,
        location: localizacao,
        role: "admin",
      }),
    );
}

async function entrar(requisicao, resposta) {
  const email = String(requisicao.body.email || "").toLowerCase();
  const usuario = await Usuario.buscarPorEmail(email);
  const senhaCorreta =
    usuario &&
    (await bcrypt.compare(
      requisicao.body.password || "",
      usuario.password_hash,
    ));
  if (!senhaCorreta) {
    return resposta.status(401).json({ error: "E-mail ou senha inválidos." });
  }
  if (usuario.status === "bloqueado") {
    return resposta.status(403).json({ error: "Esta conta está bloqueada." });
  }
  resposta.json(respostaDaSessao(usuario));
}

module.exports = {
  cadastrar,
  verificarConfiguracao,
  configurarAdministrador,
  entrar,
};
