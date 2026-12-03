var database = require("../database/config");

function buscarSensor(idSensor) {
  var instrucaoSql = `
        SELECT id, fk_unidade, fk_status_sensor FROM vw_sensor WHERE id = ${idSensor};
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function buscarLote(idLote) {
  var instrucaoSql = `
        SELECT id FROM vw_lote WHERE id = ${idLote};
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function buscarLoteAtivo(idSensor, temperatura) {
  var instrucaoSql = `
        SELECT
            idLote,
            lote,
            idTanque,
            tanque,
            temperatura_min,
            temperatura_max,
            CASE
                WHEN ROUND(${temperatura}, 1) < temperatura_min THEN 1
                WHEN ROUND(${temperatura}, 1) > temperatura_max THEN 2
                ELSE 0
            END AS fk_tipo_alerta
        FROM vw_lote_ativo
        WHERE fk_sensor = ${idSensor}
        ORDER BY dt_entrada DESC LIMIT 1;
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function listar(limite_linhas) {
  var instrucaoSql = `
        SELECT
            id,
            fk_lote,
            fk_tanque,
            lote,
            cerveja,
            tanque,
            temperatura,
            temperatura_min,
            temperatura_max,
            dt_medicao
        FROM vw_leitura_sensor
        ORDER BY dt_medicao DESC LIMIT ${limite_linhas};
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function listarPorLote(idLote, limite_linhas) {
  var instrucaoSql = `
        SELECT
            id,
            fk_lote,
            fk_tanque,
            lote,
            cerveja,
            tanque,
            temperatura,
            temperatura_min,
            temperatura_max,
            dt_medicao
        FROM vw_leitura_sensor
        WHERE fk_lote = ${idLote}
            AND dt_medicao >= dt_entrada
            AND (dt_saida IS NULL OR dt_medicao <= dt_saida)
        ORDER BY dt_medicao DESC LIMIT ${limite_linhas};
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function listarPorUnidade(idUnidade) {
  var instrucaoSql = `
        SELECT
            id,
            fk_lote,
            fk_tanque,
            lote,
            cerveja,
            tanque,
            fk_unidade,
            temperatura,
            temperatura_min,
            temperatura_max,
            dt_medicao
        FROM vw_leitura_sensor
        WHERE fk_unidade = ${idUnidade}
        ORDER BY dt_medicao DESC;
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function historico(loteId) {
  var sql = `
    SELECT *
    FROM vw_historico_lote
    WHERE id = ${loteId};
  `;

  return database.executar(sql);
}

module.exports = {
  buscarSensor,
  buscarLote,
  buscarLoteAtivo,
  listar,
  listarPorLote,
  listarPorUnidade,
  historico,
};