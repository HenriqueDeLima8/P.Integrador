const { banco } = require("../config/banco");

async function criar(
  { nome, email, senhaHash, localizacao, perfil },
  conexao = banco,
) {
  const [resultado] = await conexao.execute(
    "INSERT INTO users(name,email,password_hash,location,role) VALUES(?,?,?,?,?)",
    [nome, email, senhaHash, localizacao, perfil],
  );
  return resultado.insertId;
}

async function criarPrimeiroAdministrador(dados) {
  const conexao = await banco.getConnection();
  try {
    await conexao.beginTransaction();
    const [[registro]] = await conexao.query(
      "SELECT COUNT(*) total FROM users WHERE role='admin' FOR UPDATE",
    );
    if (registro.total !== 0) {
      await conexao.rollback();
      return null;
    }
    const id = await criar({ ...dados, perfil: "admin" }, conexao);
    await conexao.commit();
    return id;
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}

async function contarAdministradores() {
  const [[registro]] = await banco.query(
    "SELECT COUNT(*) total FROM users WHERE role='admin'",
  );
  return registro.total;
}

async function buscarPorEmail(email) {
  const [registros] = await banco.execute("SELECT * FROM users WHERE email=?", [
    email,
  ]);
  return registros[0];
}

async function buscarPorId(id) {
  const [registros] = await banco.execute(
    "SELECT id,name,email,location,role,status,created_at FROM users WHERE id=?",
    [id],
  );
  return registros[0];
}

async function buscarPerfilPublico(id) {
  const [registros] = await banco.execute(
    "SELECT u.id,u.name,u.location,u.role,u.created_at,COUNT(m.id) donated FROM users u LEFT JOIN materials m ON m.donor_id=u.id AND m.status='doado' WHERE u.id=? AND u.status='ativo' GROUP BY u.id",
    [id],
  );
  return registros[0];
}

async function listar({ busca = "", perfil = "", status = "" }) {
  const termo = `%${busca}%`;
  const [registros] = await banco.execute(
    "SELECT id,name,email,location,role,status,created_at FROM users WHERE (name LIKE ? OR email LIKE ?) AND (?='' OR role=?) AND (?='' OR status=?) ORDER BY created_at DESC",
    [termo, termo, perfil, perfil, status, status],
  );
  return registros;
}

async function atualizarStatus(id, status) {
  const [resultado] = await banco.execute(
    "UPDATE users SET status=? WHERE id=?",
    [status, id],
  );
  return resultado.affectedRows;
}

async function excluir(id) {
  const [resultado] = await banco.execute("DELETE FROM users WHERE id=?", [id]);
  return resultado.affectedRows;
}

module.exports = {
  criar,
  criarPrimeiroAdministrador,
  contarAdministradores,
  buscarPorEmail,
  buscarPorId,
  buscarPerfilPublico,
  listar,
  atualizarStatus,
  excluir,
};
