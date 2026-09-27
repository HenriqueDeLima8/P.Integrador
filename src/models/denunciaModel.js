const { banco } = require("../config/banco");

async function criar({
  denuncianteId,
  usuarioDenunciadoId,
  materialId,
  motivo,
}) {
  const [resultado] = await banco.execute(
    "INSERT INTO reports(reporter_id,reported_user_id,material_id,reason) VALUES(?,?,?,?)",
    [denuncianteId, usuarioDenunciadoId || null, materialId || null, motivo],
  );
  return resultado.insertId;
}

async function listar() {
  const [denuncias] = await banco.query(
    "SELECT rp.*,a.name reporter_name,u.name reported_name,m.title material_title FROM reports rp JOIN users a ON a.id=rp.reporter_id LEFT JOIN users u ON u.id=rp.reported_user_id LEFT JOIN materials m ON m.id=rp.material_id ORDER BY rp.created_at DESC",
  );
  return denuncias;
}

async function atualizarStatus(id, status) {
  const [resultado] = await banco.execute(
    "UPDATE reports SET status=? WHERE id=?",
    [status, id],
  );
  return resultado.affectedRows;
}

module.exports = { criar, listar, atualizarStatus };
