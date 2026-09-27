const { banco } = require("../config/banco");

async function criar(materialId, solicitanteId) {
  const [resultado] = await banco.execute(
    "INSERT INTO requests(material_id,requester_id) VALUES(?,?)",
    [materialId, solicitanteId],
  );
  return resultado.insertId;
}

async function listar(usuarioId, recebidas) {
  const campo = recebidas ? "m.donor_id" : "r.requester_id";
  const [solicitacoes] = await banco.execute(
    `SELECT r.*,m.title,m.donor_id,u.name requester_name,d.name donor_name FROM requests r JOIN materials m ON m.id=r.material_id JOIN users u ON u.id=r.requester_id JOIN users d ON d.id=m.donor_id WHERE ${campo}=? ORDER BY r.created_at DESC`,
    [usuarioId],
  );
  return solicitacoes;
}

async function atualizarStatus(id, usuarioId, status) {
  const conexao = await banco.getConnection();
  try {
    await conexao.beginTransaction();
    const [resultado] = await conexao.execute(
      "UPDATE requests r JOIN materials m ON m.id=r.material_id SET r.status=? WHERE r.id=? AND (m.donor_id=? OR r.requester_id=?)",
      [status, id, usuarioId, usuarioId],
    );
    if (resultado.affectedRows && status === "aceita") {
      await conexao.execute(
        "UPDATE materials m JOIN requests r ON r.material_id=m.id SET m.status='reservado' WHERE r.id=?",
        [id],
      );
    }
    if (resultado.affectedRows && status === "concluida") {
      await conexao.execute(
        "UPDATE materials m JOIN requests r ON r.material_id=m.id SET m.status='doado' WHERE r.id=?",
        [id],
      );
    }
    await conexao.commit();
    return resultado.affectedRows;
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}

module.exports = { criar, listar, atualizarStatus };
