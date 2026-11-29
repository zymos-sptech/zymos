import {
  getUnidade,
  getCervejas,
  getLotesUnidades,
  getTanquesUnidade,
  getProducaoUnidade,
} from "./fetch-dashboard-lote.js";

// dados do popup-detalhes-lote.js
export async function carregarDetalhesLote(idUnidade, idLote) {
  const [unidades, lotes, cervejas, tanques, producoes] = await Promise.all([
    getUnidade(),
    getLotesUnidades(idUnidade),
    getCervejas(),
    getTanquesUnidade(idUnidade),
    getProducaoUnidade(idUnidade),
  ]);

  const lote = (lotes || []).find((l) => l.id == idLote);
  if (!lote) return null;

  const unidade = (unidades || []).find((u) => u.id == idUnidade) || null;
  const cerveja = (cervejas || []).find((c) => c.id == lote.fk_cerveja) || null;
  const producao = (producoes || []).find((p) => p.fk_lote == lote.id);
  const tanque = (tanques || []).find((t) => t.id == producao?.fk_tanque) || null;

  return { lote, cerveja, unidade, tanque };
}