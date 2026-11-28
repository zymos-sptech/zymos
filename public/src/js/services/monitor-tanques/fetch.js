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

export async function carregarMonitorTanques() {
  try {
    const [unidade, tanquesUnidade] = await Promise.all([
      getUnidade(),
      getTanquesUnidade(),
    ]);
    return {
      unidade: unidade,
      tanques: tanquesUnidade,
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
}
