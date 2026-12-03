var database = require("../database/config");

function criarProducao(loteId, tanqueId, sensorId) {
  var sql = `
        INSERT INTO producao (fk_lote, fk_tanque, fk_sensor) VALUES
        (${loteId}, ${tanqueId}, ${sensorId});
    `;

  return database.executar(sql);
}

async function listarProducoes() {
  var sql = `
        SELECT
            fk_lote,
            fk_sensor,
            lote,
            fk_tanque,
            tanque,
            cerveja,
            dt_entrada,
            dt_saida
        FROM vw_producao_detalhada
        ORDER BY dt_entrada DESC;
    `;

  return database.executar(sql);
}

async function listarProducoesPorLote(loteId) {
  var sql = `
        SELECT
            fk_lote,
            fk_sensor,
            lote,
            fk_tanque,
            tanque,
            dt_entrada,
            dt_saida
        FROM vw_producao_detalhada
        WHERE fk_lote = ${loteId}
        ORDER BY dt_entrada DESC;
    `;

  return database.executar(sql);
}

async function listarProducoesPorUnidade(unidadeId) {
  var sql = `
        SELECT
            fk_lote,
            fk_sensor,
            lote,
            fk_tanque,
            tanque,
            cerveja,
            fk_unidade,
            dt_entrada,
            dt_saida
        FROM vw_producao_detalhada
        WHERE fk_unidade = ${unidadeId}
        ORDER BY dt_entrada DESC;
    `;

  return database.executar(sql);
}

async function buscarProducao(loteId, tanqueId) {
  var sql = `
        SELECT fk_lote, fk_tanque, dt_entrada, dt_saida
        FROM vw_producao
        WHERE fk_lote = ${loteId} AND fk_tanque = ${tanqueId};
    `;

  return database.executar(sql);
}

async function buscarTanque(tanqueId) {
  var sql = `SELECT id FROM vw_tanque WHERE id = ${tanqueId};`;

  return database.executar(sql);
}

async function buscarLote(loteId) {
  var sql = `SELECT id FROM vw_lote WHERE id = ${loteId};`;

  return database.executar(sql);
}

async function finalizarProducao(loteId, tanqueId, dtSaida) {
  var sql = `
        UPDATE producao SET dt_saida = "${dtSaida}"
        WHERE fk_lote = ${loteId} AND fk_tanque = ${tanqueId};
    `;

  if (dtSaida == undefined) {
    sql = `
        UPDATE producao SET dt_saida = NOW()
        WHERE fk_lote = ${loteId} AND fk_tanque = ${tanqueId};
    `;
  }

  return database.executar(sql);
}

async function deletarProducao(loteId, tanqueId) {
  var sql = `
        DELETE FROM producao
        WHERE fk_lote = ${loteId} AND fk_tanque = ${tanqueId};
    `;

  return database.executar(sql);
}

module.exports = {
  criarProducao,
  listarProducoes,
  listarProducoesPorLote,
  listarProducoesPorUnidade,
  buscarProducao,
  buscarTanque,
  buscarLote,
  finalizarProducao,
  deletarProducao,
};