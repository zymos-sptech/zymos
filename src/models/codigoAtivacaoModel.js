var database = require("../database/config");

function validarCodigo(codigo) {
  var sql = `
    SELECT 
        fk_empresa 
    FROM codigo_ativacao
    WHERE codigo = '${codigo}' AND dt_expiracao >= NOW();
    `;

  return database.executar(sql);
}

module.exports = {
  validarCodigo,
};
