const jwt = require("jsonwebtoken");

function obterSegredo() {
  return process.env.JWT_SECRET || "desenvolvimento-apenas";
}

function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, perfil: usuario.role || usuario.perfil },
    obterSegredo(),
    { expiresIn: "7d" },
  );
}

function validarToken(token) {
  return jwt.verify(token, obterSegredo());
}

module.exports = { gerarToken, validarToken };
