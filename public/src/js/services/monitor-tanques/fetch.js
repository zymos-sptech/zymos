import request from "../request.js";

export async function getUnidade() {
  const empresaId = sessionStorage.getItem("ID_EMPRESA");
  return request(`/unidades/empresa/${empresaId}`);
}

export async function getTanquesUnidade(unidadeId) {
  return request(`/tanques/${unidadeId}`);
}

export async function getCervejas() {
  const empresaId = sessionStorage.getItem("ID_EMPRESA");
  return request(`/cervejas/empresa/${empresaId}`);
}

export async function getLotesUnidades(unidadeId) {
  return request(`/lotes/unidade/${unidadeId}`);
}

export async function getProducaoUnidade(unidadeId) {
  return request(`/producoes/unidade/${unidadeId}`);
}

export async function getLeituraSensorUnidade(unidadeId) {
  return request(`/leiturasSensor/unidade/${unidadeId}`);
}

export async function getAlertasUnidade(unidadeId) {
  return request(`/alertas/unidade/${unidadeId}`);
}

export async function carregarMonitorTanques(idUnidade) {
  try {
    const unidades = (await getUnidade()) || [];
    const unidadesAtivas = unidades.filter((u) => u.fk_status_unidade == 3);

    const urlParams = new URLSearchParams(window.location.search);
    const unidadeURL = urlParams.get("unidade");

    const unidadeAlvo =
      idUnidade ||
      (unidadesAtivas.some((u) => u.id == unidadeURL)
        ? unidadeURL
        : unidadesAtivas[0]?.id);

    if (!unidadeAlvo) {
      return {
        unidade: unidades,
        tanques: [],
        cervejas: [],
        producao: [],
        leituraSensor: [],
        lotes: [],
        alertas: [],
      };
    }

    const [
      tanquesUnidade,
      cerveja,
      producaoUnidade,
      leituraSensorUnidade,
      lotesUnidade,
      alertasUnidade,
    ] = await Promise.all([
      getTanquesUnidade(unidadeAlvo),
      getCervejas(),
      getProducaoUnidade(unidadeAlvo),
      getLeituraSensorUnidade(unidadeAlvo),
      getLotesUnidades(unidadeAlvo),
      getAlertasUnidade(unidadeAlvo),
    ]);

    return {
      unidade: unidades,
      tanques: tanquesUnidade || [],
      cervejas: cerveja || [],
      producao: producaoUnidade || [],
      leituraSensor: leituraSensorUnidade || [],
      lotes: lotesUnidade || [],
      alertas: alertasUnidade || [],
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
}
