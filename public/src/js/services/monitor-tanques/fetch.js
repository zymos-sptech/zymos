import request from "../request.js";

const queryString = window.location.search;
const urlParams = new URLSearchParams(queryString);

const unidadeId = urlParams.get("unidade");

export async function getUnidade() {
  return request(`unidades/empresa/${unidadeId}`);
}

export async function getTanquesUnidade() {
  return request(`/tanques/${unidadeId}`);
}

export async function getCervejas() {
  const empresaId = sessionStorage.getItem("ID_EMPRESA");
  return request(`/cervejas/${empresaId}`);
}

export async function getLotesUnidades() {
  return request(`/lotes/unidade/${unidadeId}`);
}

export async function getProducaoUnidade() {
  return request(`/producao/unidade/${unidadeId}`);
}

export async function getLeituraSensorUnidade() {
  return request(`/leiturasSensor/unidade/${unidadeId}`);
}

export async function alertasUnidade() {
  return request(`/alertas/unidade/${unidadeId}`);
}

export async function carregarMonitorTanques() {
  try {
    const [
      unidade,
      tanquesUnidade,
      cerveja,
      producaoUnidade,
      leituraSensorUnidade,
      lotesUnidade,
      alertasUnidade,
    ] = await Promise.all([
      getUnidade(),
      getTanquesUnidade(),
      getCervejas(),
      getProducaoUnidade(),
      getLeituraSensorUnidade(),
      getLotesUnidades(),
      alertasUnidade(),
    ]);
    return {
      unidade: unidade,
      tanques: tanquesUnidade,
      cervejas: cerveja,
      producao: producaoUnidade,
      leituraSensor: leituraSensorUnidade,
      lotes: lotesUnidade,
      alertas: alertasUnidade,
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
}
