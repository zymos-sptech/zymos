var database = require("../database/config");

async function criarUsuario(nome, email, senha, cargoId, empresaId) {
  var sql = `
    INSERT INTO usuario (nome, email, senha, fk_cargo, fk_empresa, statuss) VALUES
    ("${nome}", "${email}", SHA2("${senha}", 256), ${cargoId}, ${empresaId}, 1)
    `;

  return database.executar(sql);
}

async function buscarUsuario(usuarioId, email, nome) {
  let valores = [];

  if (usuarioId !== null) {
    valores.push(`u.id = ${usuarioId}`);
  }

  if (email !== null) {
    valores.push(`u.email = "${email}"`);
  }

  if (nome !== null) {
    valores.push(`u.nome = "${nome}"`);
  }

  var sql = `
      SELECT 
        u.id, u.nome, u.email, u.cargo, u.id_empresa, u.empresa, u.plano,
        u.qtd_unidade
      FROM vw_usuario_detalhado u
      WHERE ${valores};`;

  return database.executar(sql);
}

async function autenticar(email, senha) {
  console.log(email, senha, "ema senh");
  var sqlAutenticar = `
      SELECT id FROM vw_usuario_autenticacao WHERE email = "${email}" AND senha = SHA2("${senha}", 256);
      `;

  const validarUsuario = await database.executar(sqlAutenticar);
  console.log()
  if (validarUsuario.length > 0) {
    const dados = await buscarUsuario(validarUsuario[0].id, null, null);
    console.log(dados, "dados do usuario.");
    return dados[0];
  }

  return false;
}

async function atualizarUsuario(usuarioId, nome, email, cargoId, empresaId) {
  var sqlAtualizar = `
    UPDATE usuario SET 
    nome = "${nome}", email = "${email}", fk_cargo = ${cargoId}, fk_empresa = ${empresaId}
    WHERE id = ${usuarioId};
  `;

  const atualizarUsuario = await database.executar(sqlAtualizar);

  if (atualizarUsuario.affectedRows > 0) {
    return buscarUsuario(usuarioId, null, null);
  }
}

module.exports = {
  criarUsuario,
  autenticar,
  buscarUsuario,
  atualizarUsuario,
};