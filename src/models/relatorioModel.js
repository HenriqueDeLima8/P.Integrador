const { banco } = require("../config/banco");

async function obterResumoPublico() {
  const [[usuarios], [materiais], [solicitacoes]] = await Promise.all([
    banco.query("SELECT COUNT(*) total FROM users WHERE status='ativo'"),
    banco.query(
      "SELECT COUNT(*) total FROM materials WHERE status='disponivel'",
    ),
    banco.query("SELECT COUNT(*) total FROM requests"),
  ]);
  return {
    users: usuarios[0].total,
    materials: materiais[0].total,
    requests: solicitacoes[0].total,
  };
}

async function obterResumoAdministrativo() {
  const [[usuarios], [materiais], [solicitacoes], [denuncias]] =
    await Promise.all([
      banco.query("SELECT COUNT(*) total FROM users"),
      banco.query(
        "SELECT COUNT(*) total FROM materials WHERE status<>'removido'",
      ),
      banco.query("SELECT COUNT(*) total FROM requests"),
      banco.query("SELECT COUNT(*) total FROM reports WHERE status='pendente'"),
    ]);
  return {
    users: usuarios[0].total,
    materials: materiais[0].total,
    requests: solicitacoes[0].total,
    pending_reports: denuncias[0].total,
  };
}

module.exports = { obterResumoPublico, obterResumoAdministrativo };
