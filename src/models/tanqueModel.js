var database = require("../database/config");

function buscarUnidade(idUnidade) {
  var instrucaoSql = `
        SELECT
            id,
            fk_status_unidade,
            quantidade_tanques,
            tanques_max,
            tanques_unidade,
            tanques_empresa
        FROM vw_unidade_tanques
        WHERE id = ${idUnidade};
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function buscarPorId(idTanque) {
  var instrucaoSql = `
        SELECT
            id,
            fk_unidade,
            lotes_ativos,
            producoes
        FROM vw_tanque_resumo
        WHERE id = ${idTanque};
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function buscarPorNome(idUnidade, nome, idTanqueIgnorado) {
  var instrucaoSql = `
        SELECT id FROM vw_tanque
        WHERE fk_unidade = ${idUnidade} AND nome = '${nome}' AND id <> ${idTanqueIgnorado};
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function cadastrar(idUnidade, fkUsuarioCriador, nome, capacidade) {
  var instrucaoSql = `
        INSERT INTO tanque (fk_unidade, fk_usuario_criador, nome, capacidade)
        VALUES (${idUnidade}, ${fkUsuarioCriador}, '${nome}', ${capacidade});
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function listarPorUnidade(idUnidade) {
  var instrucaoSql = `
        SELECT
            id,
            idTanque,
            fk_unidade,
            fk_usuario_criador,
            nome,
            capacidade,
            fk_status_tanque,
            status_tanque,
            fk_lote,
            lote,
            fk_cerveja,
            cerveja
        FROM vw_tanque_producao
        WHERE fk_unidade = ${idUnidade}
        ORDER BY nome;
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function listarPorTanque(idUnidade, idTanque) {
  var instrucaoSql = `
        SELECT
            id,
            idTanque,
            fk_unidade,
            fk_usuario_criador,
            nome,
            capacidade,
            fk_status_tanque,
            status_tanque,
            fk_lote,
            lote,
            fk_cerveja,
            cerveja
        FROM vw_tanque_producao
        WHERE fk_unidade = ${idUnidade} AND id = ${idTanque};
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function listarTanqueEmpresa(empresaId) {
  var sql = `
        SELECT 
            id,
            idTanque,
            fk_unidade,
            fk_usuario_criador,
            fk_status_tanque,
            status_tanque,
            nome,
            capacidade
        FROM vw_tanque_empresa
        WHERE fk_empresa = ${empresaId}
        ORDER BY fk_unidade, nome;
    `;

  return database.executar(sql);
}

function editar(idTanque, nome, capacidade, idStatusTanque) {
  var instrucaoSql = `
        UPDATE tanque
        SET nome = '${nome}', capacidade = ${capacidade}, fk_status_tanque = ${idStatusTanque}
        WHERE id = ${idTanque};
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

function deletar(idTanque) {
  var instrucaoSql = `
        DELETE FROM tanque WHERE id = ${idTanque};
    `;
  console.log("Executando a instrução SQL: \n" + instrucaoSql);
  return database.executar(instrucaoSql);
}

module.exports = {
  buscarUnidade,
  buscarPorId,
  buscarPorNome,
  cadastrar,
  listarPorUnidade,
  listarPorTanque,
  listarTanqueEmpresa,
  editar,
  deletar,
};