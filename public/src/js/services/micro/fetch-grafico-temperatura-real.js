import {
  getCervejas,
  getLotesUnidades,
  getTanquesUnidade,
  getProducaoUnidade,
  getLeituraSensorLote,
} from "./fetch-dashboard-lote.js";

// dados do grafico-temperatura-real.js
export async function carregarTemperaturaReal(idUnidade, idLote) {
  const [lotes, cervejas, tanques, producoes, leiturasLote] = await Promise.all([
    getLotesUnidades(idUnidade),
    getCervejas(),
    getTanquesUnidade(idUnidade),
    getProducaoUnidade(idUnidade),
    getLeituraSensorLote(idLote),
  ]);

  const lote = (lotes || []).find((l) => l.id == idLote);
  if (!lote) return null;

  const cerveja = (cervejas || []).find((c) => c.id == lote.fk_cerveja) || null;
  const producao = (producoes || []).find((p) => p.fk_lote == lote.id);
  const tanque = (tanques || []).find((t) => t.id == producao?.fk_tanque) || null;

  return { lote, cerveja, tanque, leiturasLote };
}