var database = require("../database/config");

function criarLote(
  codigo,
  volumeLitros,
  fkCerveja,
  fkUnidade,
  fkUsuarioCriador,
) {
  var sql = `
        INSERT INTO lote (codigo, volume_litros, fk_cerveja, fk_unidade, fk_usuario_criador) VALUES
        ("${codigo}", ${volumeLitros}, ${fkCerveja}, ${fkUnidade}, ${fkUsuarioCriador});
    `;

  return database.executar(sql);
}

async function listarLotes() {
  var sql = `
        SELECT
            id,
            codigo,
            volume_litros,
            fk_cerveja,
            cerveja,
            fk_tipo_cerveja,
            estilo,
            fk_levedura,
            levedura,
            temperatura_min,
            temperatura_max,
            tempo_fermentacao_dias,
            fk_unidade,
            nome_unidade,
            fk_tanque,
            nome_tanque,
            fk_usuario_criador,
            usuario_criador,
            fk_status_lote,
            status_lote,
            dt_inicio,
            dt_fim,
            dt_termino_previsto,
            aderencia_termica
        FROM vw_lote_detalhado
        ORDER BY dt_inicio DESC;
    `;

  return database.executar(sql);
}

async function listarLotesPorEmpresa(idEmpresa) {
  var sql = `
        SELECT
            id,
            codigo,
            volume_litros,
            fk_cerveja,
            cerveja,
            fk_tipo_cerveja,
            estilo,
            fk_levedura,
            levedura,
            temperatura_min,
            temperatura_max,
            tempo_fermentacao_dias,
            fk_unidade,
            nome_unidade,
            fk_tanque,
            nome_tanque,
            fk_usuario_criador,
            usuario_criador,
            fk_status_lote,
            status_lote,
            dt_inicio,
            dt_fim,
            dt_termino_previsto,
            aderencia_termica
        FROM vw_lote_detalhado
        WHERE fk_empresa = ${idEmpresa}
        ORDER BY dt_inicio DESC;
    `;

  return database.executar(sql);
}

async function listarLotesPorUnidade(idUnidade) {
  var sql = `
        SELECT
            id,
            codigo,
            volume_litros,
            fk_cerveja,
            cerveja,
            fk_tipo_cerveja,
            estilo,
            fk_levedura,
            levedura,
            temperatura_min,
            temperatura_max,
            tempo_fermentacao_dias,
            fk_unidade,
            nome_unidade,
            fk_tanque,
            nome_tanque,
            fk_usuario_criador,
            usuario_criador,
            fk_status_lote,
            status_lote,
            dt_inicio,
            dt_fim,
            dt_termino_previsto,
            aderencia_termica
        FROM vw_lote_detalhado
        WHERE fk_unidade = ${idUnidade}
        ORDER BY dt_inicio DESC;
    `;

  return database.executar(sql);
}

async function buscarLote(loteId) {
  var sql = `
        SELECT
            id,
            codigo,
            volume_litros,
            fk_cerveja,
            cerveja,
            fk_tipo_cerveja,
            estilo,
            fk_levedura,
            levedura,
            temperatura_min,
            temperatura_max,
            tempo_fermentacao_dias,
            fk_unidade,
            nome_unidade,
            fk_tanque,
            nome_tanque,
            fk_usuario_criador,
            usuario_criador,
            fk_status_lote,
            status_lote,
            dt_inicio,
            dt_fim,
            dt_termino_previsto,
            aderencia_termica
        FROM vw_lote_detalhado
        WHERE id = ${loteId};
    `;

  return database.executar(sql);
}

async function atualizarLote(
  loteId,
  codigo,
  volumeLitros,
  fkCerveja,
  fkUnidade,
  fkStatusLote,
) {
  var sql = `
        UPDATE lote SET codigo = "${codigo}", volume_litros = ${volumeLitros},
        fk_cerveja = ${fkCerveja}, fk_unidade = ${fkUnidade}, fk_status_lote = ${fkStatusLote}
        WHERE id = ${loteId};
    `;

  return database.executar(sql);
}

// fk_status_lote 2 = Finalizado (ver INSERT em status_lote)
async function finalizarLote(loteId) {
  var sql = `
        UPDATE lote SET fk_status_lote = 2, dt_fim = NOW()
        WHERE id = ${loteId};
    `;

  return database.executar(sql);
}

// fk_status_lote 3 = Cancelado (ver INSERT em status_lote)
async function cancelarLote(loteId) {
  var sql = `
        UPDATE lote SET fk_status_lote = 3, dt_fim = NOW()
        WHERE id = ${loteId};
    `;

  return database.executar(sql);
}

async function contarProducoesDoLote(loteId) {
  var sql = `SELECT COUNT(*) AS total FROM vw_producao_lote WHERE fk_lote = ${loteId};`;

  return database.executar(sql);
}

async function deletarLote(loteId) {
  var sql = `DELETE FROM lote WHERE id = ${loteId};`;

  return database.executar(sql);
}

module.exports = {
  criarLote,
  listarLotes,
  listarLotesPorEmpresa,
  listarLotesPorUnidade,
  buscarLote,
  atualizarLote,
  finalizarLote,
  cancelarLote,
  contarProducoesDoLote,
  deletarLote,
};