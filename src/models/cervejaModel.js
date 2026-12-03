var database = require("../database/config");

async function listarCervejaEmpresa(empresaId) {
  var sql = `
    SELECT 
        id, fk_tipo_cerveja, fk_levedura, fk_usuario_criador,
        nome, temperatura_min, temperatura_max, tempo_fermentacao_dias
    FROM vw_cerveja_empresa
    WHERE fk_empresa = ${empresaId}
    `;

  return database.executar(sql);
}

module.exports = {
  listarCervejaEmpresa,
};