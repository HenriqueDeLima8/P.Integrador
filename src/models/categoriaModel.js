const { banco } = require("../config/banco");

async function listarAtivas() {
  const [categorias] = await banco.query(
    "SELECT id,name FROM categories WHERE active=1 ORDER BY name",
  );
  return categorias;
}

async function criar(nome) {
  const [resultado] = await banco.execute(
    "INSERT INTO categories(name) VALUES(?)",
    [nome],
  );
  return resultado.insertId;
}

module.exports = { listarAtivas, criar };
