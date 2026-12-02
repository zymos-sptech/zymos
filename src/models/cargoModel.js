var database = require("../database/config");

async function criarCargo(nome, permissao) {
  var sql = `
    INSERT INTO cargo (nome, permissionamento) VALUES
    ('${nome}', ${permissao});
    `;

  return database.executar(sql);
}

async function listarCargo() {
  var sql = `SELECT id, nome, permisionamento FROM vw_cargo;`;

  return database.executar(sql);
}

async function buscarCargo(cargoId) {
  var sql = `
  SELECT id FROM vw_cargo WHERE id = ${cargoId};
  `;

  return database.executar(sql);
}

async function atualizarCargo(cargoId, nome, permisionamento) {
  var sql = `
    UPDATE cargo SET nome = '${nome}', permisionamento = ${permisionamento} WHERE id = ${cargoId};
  `;

  return database.executar(sql);
}

async function deletarCargo(cargoId) {
  var sql = `DELETE FROM cargo WHERE id = ${cargoId}`;

  return database.executar(sql);
}

module.exports = {
  criarCargo,
  buscarCargo,
  listarCargo,
  atualizarCargo,
  deletarCargo,
};