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

export async function getAlertasUnidade(unidadeId) {
  return request(`/alertas/unidade/${unidadeId}`);
}

export async function getLeituraSensorLote(loteId) {
  const leituras = (await request(`/leiturasSensor/lote/${loteId}`)) || [];
  // da mais antiga para a mais nova, já com o id do lote
  return leituras
    .map((l) => ({ ...l, fk_lote: Number(loteId) }))
    .sort((a, b) => new Date(a.dt_medicao) - new Date(b.dt_medicao));
}

export async function carregarDashboardLote(idUnidade, idLote) {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const unidadeURL = idUnidade || urlParams.get("unidade");
    console.log(unidadeURL)
    const loteURL = idLote || urlParams.get("lote");
console.log(loteURL, "lote url")
    const unidades = (await getUnidade()) || [];
    const unidadesAtivas = unidades.filter((u) => u.fk_status_unidade == 3);

    const unidade =
      unidadesAtivas.find((u) => u.id == unidadeURL) || unidadesAtivas[0];

    if (!unidade) return null;

    const lotes = (await getLotesUnidades(unidade.id)) || [];

    // lote escolhido, senão o primeiro em andamento
    const lote =
      lotes.find((l) => l.id == loteURL) ||
      lotes.find((l) => l.fk_status_lote == 1) ||
      lotes[0];

    // unidade sem nenhum lote: devolve a unidade e a lista de unidades,
    // para o seletor de unidade continuar funcionando
    if (!lote) return { unidade, unidades: unidadesAtivas, lote: null };

    // lotes da mesma receita, para o comparativo
    const mesmaReceita = lotes.filter((l) => l.fk_cerveja == lote.fk_cerveja);

    const [cervejas, tanques, producoes, alertas, leituras] = await Promise.all(
      [
        getCervejas(),
        getTanquesUnidade(unidade.id),
        getProducaoUnidade(unidade.id),
        getAlertasUnidade(unidade.id),
        Promise.all(mesmaReceita.map((l) => getLeituraSensorLote(l.id))),
      ],
    );
    console.log(leituras, "leituras do fetch");
    return {
      unidade,
      unidades: unidadesAtivas, // opções do seletor de unidade
      lote,
      lotes,
      cervejas: (cervejas || []).map((c) => ({
        ...c,
        temperatura_min: Number(c.temperatura_min),
        temperatura_max: Number(c.temperatura_max),
      })),
      tanques: tanques || [],
      producoes: producoes || [],
      alertas: alertas || [],
      leituras: leituras.flat(),
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
}

// atualiza só o que muda a cada 2 segundos
export async function carregarAoVivo(unidadeId, loteId) {
  const [leituras, alertas] = await Promise.all([
    getLeituraSensorLote(loteId),
    getAlertasUnidade(unidadeId),
  ]);

  return { leituras, alertas: alertas || [] };
}
