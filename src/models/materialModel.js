const { banco } = require("../config/banco");

async function listar(filtros = {}) {
  const condicoes = ["m.status<>'removido'"];
  const valores = [];
  if (filtros.busca) {
    condicoes.push("(m.title LIKE ? OR m.author LIKE ?)");
    valores.push(`%${filtros.busca}%`, `%${filtros.busca}%`);
  }
  if (filtros.categoria) {
    condicoes.push("m.category_id=?");
    valores.push(filtros.categoria);
  }
  if (filtros.localizacao) {
    condicoes.push("m.location LIKE ?");
    valores.push(`%${filtros.localizacao}%`);
  }
  if (filtros.condicao) {
    condicoes.push("m.item_condition=?");
    valores.push(filtros.condicao);
  }
  if (filtros.doadorId) {
    condicoes.push("m.donor_id=?");
    valores.push(filtros.doadorId);
  }
  const [materiais] = await banco.execute(
    `SELECT m.*,c.name category,u.name donor_name FROM materials m JOIN categories c ON c.id=m.category_id JOIN users u ON u.id=m.donor_id WHERE ${condicoes.join(" AND ")} ORDER BY m.created_at DESC`,
    valores,
  );
  return materiais;
}

async function buscarPorId(id) {
  const [materiais] = await banco.execute(
    "SELECT m.*,c.name category,u.name donor_name,u.location donor_location FROM materials m JOIN categories c ON c.id=m.category_id JOIN users u ON u.id=m.donor_id WHERE m.id=? AND m.status<>'removido'",
    [id],
  );
  return materiais[0];
}

async function criar(dados) {
  const [resultado] = await banco.execute(
    "INSERT INTO materials(donor_id,category_id,title,author,item_condition,location,description,additional_info,image_url) VALUES(?,?,?,?,?,?,?,?,?)",
    [
      dados.doadorId,
      dados.categoriaId,
      dados.titulo,
      dados.autor,
      dados.condicao,
      dados.localizacao,
      dados.descricao,
      dados.informacoesAdicionais || null,
      dados.imagemUrl || null,
    ],
  );
  return resultado.insertId;
}

async function atualizar(id, doadorId, campos) {
  const nomes = Object.keys(campos);
  if (!nomes.length) return 0;
  const valores = nomes.map((nome) => campos[nome]);
  valores.push(id, doadorId);
  const [resultado] = await banco.execute(
    `UPDATE materials SET ${nomes.map((nome) => `${nome}=?`).join(",")} WHERE id=? AND donor_id=?`,
    valores,
  );
  return resultado.affectedRows;
}

async function remover(id, usuarioId, perfil) {
  const [resultado] = await banco.execute(
    "UPDATE materials SET status='removido' WHERE id=? AND (donor_id=? OR ?='admin')",
    [id, usuarioId, perfil],
  );
  return resultado.affectedRows;
}

async function buscarDisponibilidade(id) {
  const [materiais] = await banco.execute(
    "SELECT donor_id,status FROM materials WHERE id=?",
    [id],
  );
  return materiais[0];
}

module.exports = {
  listar,
  buscarPorId,
  criar,
  atualizar,
  remover,
  buscarDisponibilidade,
};
