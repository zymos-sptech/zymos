var database = require("../database/config");

function buscarUnidade(idUnidade) {
    var instrucaoSql = `
        SELECT
            id,
            fk_status_unidade,
            quantidade_tanques
        FROM vw_unidade
        WHERE id = ${idUnidade};
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function buscarStatusSensor(fkStatusSensor) {
    var instrucaoSql = `
        SELECT id, nome
        FROM vw_status_sensor
        WHERE id = ${fkStatusSensor};
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function buscarPorId(idSensor) {
    var instrucaoSql = `
        SELECT
            id,
            fk_unidade,
            fk_status_sensor,
            leituras,
            producoes_ativas,
            producoes_historico
        FROM vw_sensor_resumo
        WHERE id = ${idSensor};
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function cadastrar(idUnidade, modelo) {
    var modeloSensor = modelo || "LM35";
    var instrucaoSql = `
        INSERT INTO sensor (fk_unidade, fk_status_sensor, modelo)
        VALUES (${idUnidade}, 1, '${modeloSensor}');
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function listarPorUnidade(idUnidade) {
    var instrucaoSql = `
        SELECT
            id,
            idSensor,
            fk_unidade,
            fk_status_sensor,
            status_sensor,
            modelo,
            dt_instalacao,
            fk_tanque,
            tanque,
            fk_lote,
            lote
        FROM vw_sensor_detalhado
        WHERE fk_unidade = ${idUnidade}
        ORDER BY id;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function listarPorEmpresa(idEmpresa) {
    var instrucaoSql = `
        SELECT
            id,
            idSensor,
            fk_unidade,
            fk_status_sensor,
            status_sensor,
            modelo,
            dt_instalacao,
            fk_tanque,
            tanque,
            fk_lote,
            lote
        FROM vw_sensor_detalhado
        WHERE fk_empresa = ${idEmpresa}
        ORDER BY fk_unidade, id;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function alterarStatus(idSensor, fkStatusSensor) {
    var instrucaoSql = `
        UPDATE sensor SET fk_status_sensor = ${fkStatusSensor} WHERE id = ${idSensor};
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function deletar(idSensor) {
    var instrucaoSql = `
        DELETE FROM sensor WHERE id = ${idSensor};
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    buscarUnidade,
    buscarStatusSensor,
    buscarPorId,
    cadastrar,
    listarPorUnidade,
    listarPorEmpresa,
    alterarStatus,
    deletar
}