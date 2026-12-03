var database = require("../database/config");

async function listarAlertaEmpresa(empresaId) {
  var sql = `
    SELECT
        id,
        fk_leitura,
        fk_tipo_alerta,
        tipo_alerta,
        descricao,
        dt_alerta,
        dt_resolucao,
        status_alerta,
        temperatura,
        fk_lote,
        codigo_lote,
        volume_litros,
        fk_tanque,
        nome_tanque,
        fk_unidade,
        nome_unidade
    FROM vw_alerta_detalhado
    WHERE fk_empresa = ${empresaId}
    ORDER BY dt_alerta DESC;
  `;

  return database.executar(sql);
}

async function listarAlertaUnidade(unidadeId) {
  var sql = `
    SELECT
        id,
        fk_leitura,
        fk_tipo_alerta,
        tipo_alerta,
        descricao,
        dt_alerta,
        dt_resolucao,
        status_alerta,
        temperatura,
        fk_lote,
        codigo_lote,
        volume_litros,
        fk_tanque,
        nome_tanque,
        fk_unidade,
        nome_unidade
    FROM vw_alerta_detalhado
    WHERE fk_unidade = ${unidadeId}
    ORDER BY dt_alerta DESC;
  `;

  return database.executar(sql);
}

async function listarAlertaLote(loteId) {
  var sql = `
    SELECT *
    FROM vw_alerta_lote
    WHERE fk_lote = ${loteId}
    ORDER BY dt_alerta DESC;
  `;

  return database.executar(sql);
}

module.exports = {
  listarAlertaEmpresa,
  listarAlertaUnidade,
  listarAlertaLote,
};